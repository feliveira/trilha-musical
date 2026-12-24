import type { ModuleDef } from '#shared/types'
import { modulo01 } from './modulo-01'
import { modulo02 } from './modulo-02'
import { modulo03 } from './modulo-03'
import { modulo04 } from './modulo-04'
import { modulo05 } from './modulo-05'
import { modulo06 } from './modulo-06'
import { modulo07 } from './modulo-07'
import { modulo08 } from './modulo-08'
import { modulo09 } from './modulo-09'
import { modulo10 } from './modulo-10'
import { modulo11 } from './modulo-11'
import { modulo12 } from './modulo-12'
import { modulo13 } from './modulo-13'
import { modulo14 } from './modulo-14'
import { modulo15 } from './modulo-15'
import { modulo16 } from './modulo-16'

export const TOTAL_MODULES = 16

/** Nota mínima (%) no módulo anterior para liberar o próximo */
export const PASS_SCORE = 60

/** Quantidade de questões por sessão de exercícios */
export const QUESTIONS_PER_SESSION = 12

const ready: ModuleDef[] = [
  modulo01, modulo02, modulo03, modulo04,
  modulo05, modulo06, modulo07, modulo08,
  modulo09, modulo10, modulo11, modulo12,
  modulo13, modulo14, modulo15, modulo16,
]

/** Os 16 módulos do método. Os que ainda não têm conteúdo aparecem como "Em breve". */
export const modules: ModuleDef[] = Array.from({ length: TOTAL_MODULES }, (_, i) => {
  const id = i + 1
  return (
    ready.find((m) => m.id === id) ?? {
      id,
      title: `Módulo ${id}`,
      subtitle: 'Conteúdo em preparação',
      available: false,
      theory: [],
      questions: [],
    }
  )
})

export function getModule(id: number) {
  return modules.find((m) => m.id === id)
}
