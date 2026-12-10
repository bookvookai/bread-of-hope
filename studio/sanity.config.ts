import {visionTool} from '@sanity/vision'
import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {schemaTypes} from './schemaTypes'
import {SINGLETON_TYPES} from './schemaTypes/constants'
import {defaultDocumentNode, structure} from './structure'

/**
 * Types with a fixed set of documents: singletons, and the policy pages
 * (the website links to each one). They can be edited and published, but
 * not created, duplicated or deleted.
 */
const FIXED_TYPES = [...SINGLETON_TYPES, 'legalPage']
const FIXED_ACTIONS = new Set(['publish', 'discardChanges', 'restore'])

export default defineConfig({
  name: 'default',
  title: 'Bread of Hope',

  projectId: 'tsc50jyq',
  dataset: 'production',

  plugins: [structureTool({structure, defaultDocumentNode}), visionTool()],

  schema: {
    types: schemaTypes,
    // Hide fixed types from the global “Create” menu.
    templates: (templates) => templates.filter(({schemaType}) => !FIXED_TYPES.includes(schemaType)),
  },

  document: {
    actions: (actions, {schemaType}) =>
      FIXED_TYPES.includes(schemaType)
        ? actions.filter(({action}) => action && FIXED_ACTIONS.has(action))
        : actions,
  },
})
