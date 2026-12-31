import { azkaRoutes } from '../modules/azka/routes'
import { fasyaRoutes } from '../modules/fasya/routes'
import { hekalRoutes } from '../modules/hekal/routes'
import { ridhoRoutes } from '../modules/ridho/routes'
import type { AppRoute } from './routes'

// Daftar route seluruh modul (Azka, Fasya, Hekal, Ridho).
export const appRoutes: AppRoute[] = [...azkaRoutes, ...fasyaRoutes, ...hekalRoutes, ...ridhoRoutes]
