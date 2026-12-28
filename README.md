> This repository is part of the **[NextStep](https://github.com/julien-schiele/NextStep)** project. See the main repository for the full overview, architecture, and setup instructions.

# NextStep_FE
NextStep - Next.js Frontend - progress one day at a time

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, next-intl (en/fr/es). It runs with the
Docker Compose stack of the main repository; inside the `nextjs` container:

```bash
yarn lint             # ESLint (CI gate)
yarn typecheck        # tsc --noEmit
yarn build            # production build
yarn generate:types   # regenerate API types from the backend OpenAPI schema
```

## Copyright

Image by <a href="https://pixabay.com/users/cindynhiart-17986123/?utm_source=link-attribution&utm_medium=referral&utm_campaign=image&utm_content=5635784">Nhi Nguyễn Tường</a> from <a href="https://pixabay.com//?utm_source=link-attribution&utm_medium=referral&utm_campaign=image&utm_content=5635784">Pixabay</a>
