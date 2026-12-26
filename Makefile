PNPM ?= pnpm
SCRIPTS := dev start build preview serve typecheck lint format fmt fix test check ci

.PHONY: install $(SCRIPTS) lint-fix format-check e2e

install:
	$(PNPM) install --frozen-lockfile

$(SCRIPTS):
	$(PNPM) run $@

lint-fix:
	$(PNPM) run lint:fix

format-check:
	$(PNPM) run format:check

e2e:
	$(PNPM) run test:e2e
