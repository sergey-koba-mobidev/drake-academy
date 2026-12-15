COMPOSE = docker compose
RUN = $(COMPOSE) run --rm dev

.PHONY: install dev test test-watch typecheck validate build preview https e2e icons sprites shell clean

install:      ## Install npm dependencies inside the container
	$(RUN) npm install

dev:          ## Dev server with HMR on http://localhost:5173/drake-academy/
	$(COMPOSE) up dev

test:         ## Run unit tests + level validation once
	$(RUN) npm test

test-watch:   ## Unit tests in watch mode
	$(COMPOSE) up test

typecheck:
	$(RUN) npm run typecheck

validate:     ## Check that every level is solvable by its reference solution
	$(RUN) npm run validate

build:        ## Production build into dist/
	$(RUN) npm run build

preview:      ## Build + serve production bundle on http://localhost:4173/drake-academy/
	$(COMPOSE) up preview

https:        ## Preview over HTTPS for installing on a tablet (port 8443)
	$(COMPOSE) up preview https

e2e:          ## Playwright end-to-end tests
	$(COMPOSE) up -d preview
	$(COMPOSE) run --rm e2e sh -c 'node tools/wait-for.mjs && npx playwright test'
	$(COMPOSE) stop preview

icons:        ## Regenerate PWA icons from the pixel art
	$(RUN) npm run icons

sprites:      ## Render a sprite sheet preview to tools/out/
	$(RUN) npm run sprites

shell:
	$(RUN) bash

clean:
	$(COMPOSE) down -v
	rm -rf dist test-results playwright-report
