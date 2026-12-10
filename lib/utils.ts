import { createCn } from "cn/config"

// Teach the merger the @theme type tokens, so `text-h4` overrides shadcn's `text-sm` instead of both surviving.
export const cn = createCn({
  extend: {
    classGroups: {
      "font-size": [
        { text: ["display", "display-lg", "h1", "h2", "h3", "h4", "body-lg", "body", "label", "small", "caption", "code"] },
      ],
    },
  },
})
