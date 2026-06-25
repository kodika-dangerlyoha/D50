'use strict'

const path = require('path')
const { compileStrapi, createStrapi } = require('@strapi/core')
const configurePermissions = require('../src/bootstrap/permissions')
const seed = require('../src/bootstrap/seed')

async function main() {
	process.chdir(path.resolve(__dirname, '..'))
	const appContext = await compileStrapi()
	const strapi = await createStrapi(appContext).load()

	try {
		await configurePermissions(strapi)
		await seed(strapi)
		console.log('[seed:once] Catalog seed completed')
	} finally {
		await strapi.destroy()
	}
}

main().catch((error) => {
	console.error('[seed:once] Failed:', error)
	process.exitCode = 1
})
