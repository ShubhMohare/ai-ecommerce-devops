FROM node:22-alpine

WORKDIR /app

RUN apk upgrade --no-cache

ENV PATH=/app/node_modules/.bin:$PATH

COPY package.json package-lock.json ./

RUN npm ci --no-audit --no-fund

COPY . .

EXPOSE 5173

CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
