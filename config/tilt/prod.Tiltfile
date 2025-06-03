def start(landscape, platform, service, port, live):

    # Build API image
    api_image_name = platform + "-" + service + "-api"
    docker_build(
        api_image_name,
        '.',
        dockerfile = './infra/Dockerfile',
    )

    # Build migration image
    migration_image_name = platform + "-" + service + "-migration"
    docker_build(
        migration_image_name,
        '.',
        dockerfile = './infra/migrate.Dockerfile',
    )

    # Build cronjob
    cronjob_image_name = platform + "-" + service + "-cronjob"
    docker_build(
        cronjob_image_name,
        '.',
        dockerfile = './infra/cronjob.Dockerfile',
    )

    # Add Link
    k8s_resource(
       workload = api_image_name,
       links=[
         link('http://api.' + service + '.' + platform + '.' + landscape +  '.lvh.me:' + str(port) + '/api-docs','API')
       ]
    )
