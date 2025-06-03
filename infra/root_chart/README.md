# gotrade-gopulse-root

![Version: 0.1.0](https://img.shields.io/badge/Version-0.1.0-informational?style=flat-square) ![Type: application](https://img.shields.io/badge/Type-application-informational?style=flat-square) ![AppVersion: 1.16.0](https://img.shields.io/badge/AppVersion-1.16.0-informational?style=flat-square)

crm

## Requirements

| Repository | Name | Version |
|------------|------|---------|
| file://../api_chart | api(gotrade-gopulse-api) | 0.1.0 |
| file://../cronjob_chart | cronjob(gotrade-gopulse-cronjob) | 0.1.0 |
| file://../migration_chart | migration(gotrade-gopulse-migration) | 0.1.0 |
| file://../test_chart | test(gotrade-gopulse-test) | 0.1.0 |
| oci://ghcr.io/dragonflydb/dragonfly/helm | rediscache(dragonfly) | v1.8.0 |
| oci://registry-1.docker.io/bitnamicharts | storagestorage(minio) | 12.7.0 |
| oci://registry-1.docker.io/bitnamicharts | gtidb(mysql) | 9.10.10 |
| oci://registry-1.docker.io/bitnamicharts | maindb(postgresql) | 12.5.5 |
| oci://registry-1.docker.io/bitnamicharts | redshiftdb(postgresql) | 12.5.5 |

## Values

| Key | Type | Default | Description |
|-----|------|---------|-------------|
| api.affinity | object | `{}` |  |
| api.autoscaling.enabled | bool | `false` |  |
| api.autoscaling.maxReplicas | int | `100` |  |
| api.autoscaling.minReplicas | int | `3` |  |
| api.autoscaling.targetCPUUtilizationPercentage | int | `80` |  |
| api.autoscaling.targetMemoryUtilizationPercentage | int | `80` |  |
| api.config.mode | string | `"app"` |  |
| api.envFromSecret | string | `"gotrade-gopulse-secrets"` |  |
| api.image.pullPolicy | string | `"IfNotPresent"` |  |
| api.image.repository | string | `"gotrade-gopulse-api"` |  |
| api.image.tag | string | `""` |  |
| api.imagePullSecrets[0].name | string | `"regcred"` |  |
| api.ingress.annotations | object | `{}` |  |
| api.ingress.className | string | `"traefik"` |  |
| api.ingress.enabled | bool | `true` |  |
| api.ingress.hosts[0].host | string | `"api.gopulse.gotrade.local.lvh.me"` |  |
| api.ingress.hosts[0].paths[0].path | string | `"/"` |  |
| api.ingress.hosts[0].paths[0].pathType | string | `"ImplementationSpecific"` |  |
| api.ingress.tls[0].hosts[0] | string | `"api.gopulse.gotrade.local.lvh.me"` |  |
| api.ingress.tls[0].issuerRef | string | `"sample"` |  |
| api.ingress.tls[0].secretName | string | `"host"` |  |
| api.livenessProbe.httpGet.path | string | `"/"` |  |
| api.livenessProbe.httpGet.port | string | `"http"` |  |
| api.livenessProbe.initialDelaySeconds | int | `5` |  |
| api.mountConfig | bool | `false` |  |
| api.nodeSelector | object | `{}` |  |
| api.podAnnotations | object | `{}` |  |
| api.podSecurityContext | object | `{}` |  |
| api.readinessProbe.httpGet.path | string | `"/"` |  |
| api.readinessProbe.httpGet.port | string | `"http"` |  |
| api.readinessProbe.initialDelaySeconds | int | `5` |  |
| api.replicaCount | int | `1` |  |
| api.resources.limits.cpu | int | `1` |  |
| api.resources.limits.memory | string | `"1Gi"` |  |
| api.resources.requests.cpu | string | `"100m"` |  |
| api.resources.requests.memory | string | `"128Mi"` |  |
| api.securityContext | object | `{}` |  |
| api.service.containerPort | int | `3000` |  |
| api.service.port | int | `80` |  |
| api.service.type | string | `"ClusterIP"` |  |
| api.serviceAccount.annotations | object | `{}` |  |
| api.serviceAccount.create | bool | `false` |  |
| api.serviceAccount.name | string | `""` |  |
| api.serviceTree.<<.landscape | string | `"develop"` |  |
| api.serviceTree.<<.layer | string | `"2"` |  |
| api.serviceTree.<<.platform | string | `"gotrade"` |  |
| api.serviceTree.<<.service | string | `"gopulse"` |  |
| api.serviceTree.<<.team | string | `"PBC"` |  |
| api.serviceTree.designation | string | `"api"` |  |
| api.tolerations | list | `[]` |  |
| cronjob.affinity | object | `{}` |  |
| cronjob.config.mode | string | `"app"` |  |
| cronjob.envFromSecret | string | `"gotrade-gopulse-secrets"` |  |
| cronjob.image.pullPolicy | string | `"IfNotPresent"` |  |
| cronjob.image.repository | string | `"gotrade-gopulse-cronjob"` |  |
| cronjob.image.tag | string | `""` |  |
| cronjob.mountConfig | bool | `false` |  |
| cronjob.nodeSelector | object | `{}` |  |
| cronjob.podAnnotations | object | `{}` |  |
| cronjob.podSecurityContext | object | `{}` |  |
| cronjob.securityContext | object | `{}` |  |
| cronjob.serviceAccount.annotations | object | `{}` |  |
| cronjob.serviceAccount.create | bool | `false` |  |
| cronjob.serviceAccount.name | string | `""` |  |
| cronjob.serviceTree.<<.landscape | string | `"develop"` |  |
| cronjob.serviceTree.<<.layer | string | `"2"` |  |
| cronjob.serviceTree.<<.platform | string | `"gotrade"` |  |
| cronjob.serviceTree.<<.service | string | `"gopulse"` |  |
| cronjob.serviceTree.<<.team | string | `"PBC"` |  |
| cronjob.serviceTree.designation | string | `"api"` |  |
| cronjob.tolerations | list | `[]` |  |
| gtidb.architecture | string | `"standalone"` |  |
| gtidb.auth.database | string | `"gti"` |  |
| gtidb.auth.password | string | `"supersecret"` |  |
| gtidb.auth.username | string | `"admin"` |  |
| gtidb.enable | bool | `false` |  |
| gtidb.nameOverride | string | `"gti-database"` |  |
| gtidb.primary.persistence.enabled | bool | `false` |  |
| gtidb.primary.persistence.size | string | `"8Gi"` |  |
| maindb.architecture | string | `"standalone"` |  |
| maindb.auth.database | string | `"main"` |  |
| maindb.auth.password | string | `"supersecret"` |  |
| maindb.auth.username | string | `"admin"` |  |
| maindb.enable | bool | `false` |  |
| maindb.nameOverride | string | `"main-database"` |  |
| maindb.primary.persistence.enabled | bool | `false` |  |
| maindb.primary.persistence.size | string | `"8Gi"` |  |
| migration.affinity | object | `{}` |  |
| migration.command[0] | string | `"node"` |  |
| migration.command[1] | string | `"dist/src/migrate"` |  |
| migration.config.mode | string | `"migration"` |  |
| migration.envFromSecret | string | `"gotrade-gopulse-secrets"` |  |
| migration.image.pullPolicy | string | `"IfNotPresent"` |  |
| migration.image.repository | string | `"gotrade-gopulse-migration"` |  |
| migration.image.tag | string | `""` |  |
| migration.imagePullSecrets | list | `[]` |  |
| migration.mountConfig | bool | `true` |  |
| migration.nodeSelector | object | `{}` |  |
| migration.podAnnotations | object | `{}` |  |
| migration.podSecurityContext | object | `{}` |  |
| migration.resources.limits.cpu | int | `2` |  |
| migration.resources.limits.memory | string | `"4Gi"` |  |
| migration.resources.requests.cpu | int | `1` |  |
| migration.resources.requests.memory | string | `"2Gi"` |  |
| migration.securityContext | object | `{}` |  |
| migration.serviceAccount.annotations | object | `{}` |  |
| migration.serviceAccount.create | bool | `false` |  |
| migration.serviceAccount.name | string | `""` |  |
| migration.serviceTree.<<.landscape | string | `"develop"` |  |
| migration.serviceTree.<<.layer | string | `"2"` |  |
| migration.serviceTree.<<.platform | string | `"gotrade"` |  |
| migration.serviceTree.<<.service | string | `"gopulse"` |  |
| migration.serviceTree.<<.team | string | `"PBC"` |  |
| migration.serviceTree.designation | string | `"migration"` |  |
| migration.tolerations | list | `[]` |  |
| rediscache.enable | bool | `false` |  |
| rediscache.extraArgs[0] | string | `"--requirepass=supersecret"` |  |
| rediscache.nameOverride | string | `"redis-cache"` |  |
| rediscache.storage.enabled | bool | `false` |  |
| redshiftdb.architecture | string | `"standalone"` |  |
| redshiftdb.auth.database | string | `"redshift"` |  |
| redshiftdb.auth.password | string | `"supersecret"` |  |
| redshiftdb.auth.username | string | `"admin"` |  |
| redshiftdb.enable | bool | `false` |  |
| redshiftdb.nameOverride | string | `"redshift-database"` |  |
| redshiftdb.primary.persistence.enabled | bool | `false` |  |
| redshiftdb.primary.persistence.size | string | `"8Gi"` |  |
| secret.doppler.enable | bool | `false` | whether to use doppler store for secret |
| secret.fake.enable | bool | `false` |  |
| secret.name | string | `"gotrade-gopulse-secrets"` |  |
| serviceTree.landscape | string | `"develop"` |  |
| serviceTree.layer | string | `"2"` |  |
| serviceTree.platform | string | `"gotrade"` |  |
| serviceTree.service | string | `"gopulse"` |  |
| serviceTree.team | string | `"PBC"` |  |
| storagestorage.auth.rootPassword | string | `"supersecret"` |  |
| storagestorage.auth.rootUser | string | `"admin"` |  |
| storagestorage.enable | bool | `false` |  |
| storagestorage.nameOverride | string | `"storage-storage"` |  |
| storagestorage.persistence.enabled | bool | `false` |  |
| storagestorage.persistence.size | string | `"10Gi"` |  |
| tags.active | bool | `true` |  |
| test.affinity | object | `{}` |  |
| test.command[0] | string | `"vitest"` |  |
| test.command[1] | string | `"run"` |  |
| test.command[2] | string | `"--config"` |  |
| test.command[3] | string | `"./config/test/vitest.int.report.config.ts"` |  |
| test.config.mode | string | `"app"` |  |
| test.envFromSecret | string | `"gotrade-gopulse-secrets"` |  |
| test.image.pullPolicy | string | `"IfNotPresent"` |  |
| test.image.repository | string | `"gotrade-gopulse-test"` |  |
| test.image.tag | string | `""` |  |
| test.imagePullSecrets | list | `[]` |  |
| test.mode | string | `"pod"` |  |
| test.mountConfig | bool | `true` |  |
| test.nodeSelector | object | `{}` |  |
| test.podAnnotations | object | `{}` |  |
| test.podSecurityContext | object | `{}` |  |
| test.resources.limits.cpu | int | `2` |  |
| test.resources.limits.memory | string | `"4Gi"` |  |
| test.resources.requests.cpu | string | `"200m"` |  |
| test.resources.requests.memory | string | `"256Mi"` |  |
| test.securityContext | object | `{}` |  |
| test.serviceAccount.annotations | object | `{}` |  |
| test.serviceAccount.create | bool | `false` |  |
| test.serviceAccount.name | string | `""` |  |
| test.serviceTree.<<.landscape | string | `"develop"` |  |
| test.serviceTree.<<.layer | string | `"2"` |  |
| test.serviceTree.<<.platform | string | `"gotrade"` |  |
| test.serviceTree.<<.service | string | `"gopulse"` |  |
| test.serviceTree.<<.team | string | `"PBC"` |  |
| test.serviceTree.designation | string | `"test"` |  |
| test.tolerations | list | `[]` |  |
| test.volume.enable | bool | `false` |  |

----------------------------------------------
Autogenerated from chart metadata using [helm-docs v1.11.0](https://github.com/norwoodj/helm-docs/releases/v1.11.0)
