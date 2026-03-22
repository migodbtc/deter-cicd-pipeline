// --- PARAMETERS ---

param location string
param mySQLDatabase string
// @secure()
// param mySQLPassword 
param mySQLRootUser string
@secure()
param mysqlRootPassword string
param mySQLConnection string
param mySQLUser string
param mySQLCertification string
param appMasterAccount string = 'master@pccnet.edu.ph'
@secure()
param appMasterPassword string
param runDbSeed string = 'true'

// --- SERVICE PLAN ---

resource appServicePlan 'Microsoft.Web/serverfarms@2023-12-01' = {
  name: 'deter-service-plan'
  location: location
  kind: 'linux'
  sku: {
    name: 'B1'
    tier: 'Basic'
    size: 'B1'
    family: 'B'
    capacity: 1
  }
  properties: {
    reserved: true
  }
}

// --- SERVICES ---

resource containerRegistry 'Microsoft.ContainerRegistry/registries@2023-07-01' = {
  name: 'acrDeterAnalytics'
  location: location
  sku: {
    name: 'Basic'
  }
  properties: {
    adminUserEnabled: true
  }
}

resource redisCache 'Microsoft.Cache/redis@2023-08-01' = {
  name: 'deter-analytics-cache'
  location: location
  properties: {
    sku: {
      name: 'Basic'
      family: 'C'
      capacity: 0
    }
  }
}

resource mysqlServer 'Microsoft.DBforMySQL/flexibleServers@2023-12-30' = {
  name: 'deter-analytics-db'
  location: location
  sku: {
    name: 'Standard_B1ms'
    tier: 'Burstable'
  }
  properties: {
    administratorLogin: 'db_admin'
    administratorLoginPassword: mysqlRootPassword
    version: '8.0.21'
    storage: {
      storageSizeGB: 20
    }
    network: {
      delegatedSubnetResourceId: virtualNetwork.properties.subnets[1].id
      privateDnsZoneResourceId: mysqlDnsZone.id
    }
  }
  dependsOn: [mysqlDnsZoneVnetLink]
}

resource appDatabase 'Microsoft.DBforMySQL/flexibleServers/databases@2023-12-30' = {
  parent: mysqlServer
  name: mySQLDatabase
  properties: {
    charset: 'utf8mb4'
    collation: 'utf8mb4_unicode_ci'
  }
}

resource laravelApp 'Microsoft.Web/sites@2023-12-01' = {
  name: 'deter-analytics'
  location: location
  kind: 'app,linux,container'
  properties: {
    serverFarmId: appServicePlan.id
    siteConfig: {
      // Change version to relevant Docker image in ACR
      linuxFxVersion: 'DOCKER|${containerRegistry.properties.loginServer}/deter-analytics-laravel-app:latest'
      appSettings: [
        // ACR/Docker Env
        {
          name: 'DOCKER_REGISTRY_SERVER_URL'
          value: 'https://${containerRegistry.properties.loginServer}'
        }
        {
          name: 'DOCKER_REGISTRY_SERVER_USERNAME'
          value: containerRegistry.listCredentials().username
        }
        {
          name: 'DOCKER_REGISTRY_SERVER_PASSWORD'
          value: containerRegistry.listCredentials().passwords[0].value
        }
        // Database Env
        {
          name: 'DB_CONNECTION'
          value: mySQLConnection
        }
        {
          name: 'DB_HOST'
          value: mysqlServer.properties.fullyQualifiedDomainName
        }
        {
          name: 'DB_USERNAME'
          value: mySQLRootUser
        }
        {
          name: 'DB_PASSWORD'
          value: mysqlRootPassword
        }
        // Certification Env
        {
          name: 'MYSQL_ATTR_SSL_CA'
          value: mySQLCertification
        }
        // Redis Env
        {
          name: 'REDIS_HOST'
          value: redisCache.properties.hostName
        }
        {
          name: 'REDIS_PASSWORD'
          value: redisCache.listKeys().primaryKey
        }
        {
          name: 'REDIS_PORT'
          value: '6380'
        }
        {
          name: 'REDIS_SCHEME'
          value: 'tls'
        }
        {
          name: 'APP_MASTER_ACCOUNT'
          value: appMasterAccount
        }
        {
          name: 'APP_MASTER_PASSWORD'
          value: appMasterPassword
        }
        {
          name: 'RUN_DB_SEED'
          value: runDbSeed
        }
      ]
    }
  }
}

resource pythonWorker 'Microsoft.Web/sites@2023-12-01' = {
  name: 'worker-deter-dev'
  location: location
  kind: 'app,linux,container'
  properties: {
    serverFarmId: appServicePlan.id
    siteConfig: {
      appSettings: [
        {
          name: 'DOCKER_REGISTRY_SERVER_URL'
          value: 'https://${containerRegistry.properties.loginServer}'
        }
        {
          name: 'DOCKER_REGISTRY_SERVER_USERNAME'
          value: containerRegistry.listCredentials().username
        }
        {
          name: 'DOCKER_REGISTRY_SERVER_PASSWORD'
          value: containerRegistry.listCredentials().passwords[0].value
        }
        {
          name: 'REDIS_HOST'
          value: redisCache.properties.hostName
        }
        {
          name: 'REDIS_PASSWORD'
          value: redisCache.listKeys().primaryKey
        }
        {
          name: 'REDIS_PORT'
          value: '6380'
        }
        {
          name: 'MYSQL_HOST'
          value: mysqlServer.properties.fullyQualifiedDomainName
        }
        {
          name: 'MYSQL_USER'
          value: mySQLUser
        }
        {
          name: 'MYSQL_PASSWORD'
          value: mysqlRootPassword
        }
      ]
    }
  }
}

// --- NETWORK & CONNECTION ---

resource virtualNetwork 'Microsoft.Network/virtualNetworks@2023-09-01' = {
  name: 'deter-analytics-vnet'
  location: location
  properties: {
    addressSpace: { addressPrefixes: ['10.0.0.0/16'] }
    subnets: [
      {
        name: 'app-subnet'
        properties: {
          addressPrefix: '10.0.1.0/24'
          delegations: [
            {
              name: 'appServiceDelegation'
              properties: {
                serviceName: 'Microsoft.Web/serverFarms'
              }
            }
          ]
        }
      }
      {
        name: 'mysql-subnet'
        properties: {
          addressPrefix: '10.0.2.0/24'
          delegations: [
            {
              name: 'mysqlDelegation'
              properties: {
                serviceName: 'Microsoft.DBforMySQL/flexibleServers'
              }
            }
          ]
        }
      }
    ]
  }
}

resource mysqlDnsZone 'Microsoft.Network/privateDnsZones@2020-06-01' = {
  name: 'deter-analytics-db.private.mysql.database.azure.com'
  location: 'global'
}

resource mysqlDnsZoneVnetLink 'Microsoft.Network/privateDnsZones/virtualNetworkLinks@2020-06-01' = {
  parent: mysqlDnsZone
  name: 'mysqlVnetLink'
  location: 'global'
  properties: {
    virtualNetwork: { id: virtualNetwork.id }
    registrationEnabled: false
  }
}

resource laravelVnetIntegration 'Microsoft.Web/sites/networkConfig@2023-12-01' = {
  parent: laravelApp
  name: 'virtualNetwork'
  properties: {
    subnetResourceId: virtualNetwork.properties.subnets[0].id
  }
}

resource workerVnetIntegration 'Microsoft.Web/sites/networkConfig@2023-12-01' = {
  parent: pythonWorker
  name: 'virtualNetwork'
  properties: {
    subnetResourceId: virtualNetwork.properties.subnets[0].id
  }
}

// --- OUTPUTS ---

// Configurations/Parameters
output locationParam string = location

// Services
output containerRegistryId string = containerRegistry.id
output redisCacheName string = redisCache.name
output mysqlServerName string = mysqlServer.name

// Networks
output vnetId string = virtualNetwork.id
output appSubnetId string = virtualNetwork.properties.subnets[0].id
output mysqlSubnetId string = virtualNetwork.properties.subnets[1].id
output dnsZoneName string = mysqlDnsZone.name

// Integration (Network-Service)
output vnetLinkId string = mysqlDnsZoneVnetLink.id
output laravelVnetIntegrationStatus string = laravelVnetIntegration.properties.subnetResourceId
output workerVnetIntegrationStatus string = workerVnetIntegration.properties.subnetResourceId

// Final Outputs
output acrLoginServer string = containerRegistry.properties.loginServer
output acrName string = containerRegistry.name
output laravelAppName string = laravelApp.name
output mysqlHost string = mysqlServer.properties.fullyQualifiedDomainName
output redisHost string = redisCache.properties.hostName
