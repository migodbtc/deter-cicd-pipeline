// --- PARAMETERS ---

param location string

@secure()
param mysqlRootPassword string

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

resource appServicePlan 'Microsoft.Web/serverfarms@2023-12-01' = {
  name: 'deter-analytics-asp'
  location: location
  kind: 'linux'
  sku: {
    name: 'B1'
    tier: 'Basic'
  }
  properties: {
    reserved: true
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

resource laravelApp 'Microsoft.Web/sites@2023-12-01' = {
  name: 'deter-analytics'
  location: location
  kind: 'app,linux,container'
  properties: {
    serverFarmId: appServicePlan.id
    siteConfig: {
      linuxFxVersion: 'DOCKER|${containerRegistry.properties.loginServer}/deter-analytics:latest'
      // appCommandLine: 'entrypoint.sh'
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
          name: 'DB_HOST'
          value: mysqlServer.properties.fullyQualifiedDomainName
        }
        {
          name: 'DB_USERNAME'
          value: 'db_admin'
        }
        {
          name: 'DB_PASSWORD'
          value: mysqlRootPassword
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
      alwaysOn: true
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
          value: 'db_admin'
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

output acrLoginServer string = containerRegistry.properties.loginServer
output acrName string = containerRegistry.name
output laravelAppName string = laravelApp.name
output mysqlHost string = mysqlServer.properties.fullyQualifiedDomainName
output redisHost string = redisCache.properties.hostName
