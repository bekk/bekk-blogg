import { DEFAULT_ANNOTATIONS, DEFAULT_DECORATORS, defineType } from 'sanity'

import { glossaryAnnotation, validateGlossaryWithoutLinks } from './annotations'

const infoBlock = defineType({
  title: 'Info block',
  description: 'A light green block',
  name: 'infoBlock',
  type: 'object',
  fields: [
    {
      title: 'Content',
      name: 'content',
      type: 'array',
      of: [
        {
          type: 'block',
          // Samme marks som standard, pluss ordforklaringer
          marks: {
            decorators: DEFAULT_DECORATORS,
            annotations: [...DEFAULT_ANNOTATIONS, glossaryAnnotation],
          },
          validation: (rule) => rule.custom(validateGlossaryWithoutLinks).warning(),
        },
      ],
      validation: (rule) => rule.required(),
    },
  ],
})

export default infoBlock
