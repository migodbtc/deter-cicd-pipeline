// bare minimum syntax to run azd up
resource acr 'Microsoft.ContainerRegistry/registries@2023-07-01' = {
  name: 'acrDeterAnalytics'
  location: 'southeastasia'
  sku: {
    name: 'Basic'
  }
}

// app service plan placeholder - required before awa
resource asp 'Microsoft.Web/serverfarms@2023-12-01' = {
  name: 'deter-analytics-asp'
  location: 'southeastasia'
  sku: {
    name: 'B1'
    tier: 'Basic'
  }
}

// web app placeholder
resource awa 'Microsoft.Web/sites@2023-12-01' = {
  name: 'deter-analytics'
  location: 'southeastasia'
  properties: {
    serverFarmId: asp.id
  }
}

// database resource placeholder
resource adm 'Microsoft.DBforMySQL/flexibleServers@2023-12-30' = {
  name: 'deter-analytics-db'
  location: 'southeastasia'
  sku: {
    name: 'Standard_B1ms'
    tier: 'Burstable'
  }
  properties: {
    administratorLogin: 'adminuser'
    administratorLoginPassword: 'P@ssword1234!'
    version: '8.0.21'
    storage: {
      storageSizeGB: 20
    }
  }
}
