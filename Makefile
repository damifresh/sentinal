.PHONY: install demo dev build check clean

install:
	npm install

demo:
	npm run demo

dev:
	npm run dev

build:
	npm run build

check:
	npm run check

clean:
	rm -rf dist node_modules