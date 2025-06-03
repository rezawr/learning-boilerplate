def start(landscape, platform, service, port, live):

    # Build API
    api_image_name = platform + "-" + service + "-api"
    docker_build(
        api_image_name,
        '.',
        dockerfile = './infra/dev.Dockerfile',
        entrypoint='./scripts/docker_entry.sh',
        live_update=[
            sync('.', '/app'),
        ]
    )

    # Build Cronjob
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
