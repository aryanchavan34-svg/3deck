FROM node:22-alpine AS base
WORKDIR /app
COPY package*.json ./
COPY client/package*.json ./client/
COPY server/package*.json ./server/
RUN npm install

FROM base AS build
ENV DATABASE_URL=postgresql://build:build@localhost:5432/build
COPY . .
RUN npm run db:generate
RUN npm run build

FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app /app
EXPOSE 4000
CMD ["npm", "--workspace", "server", "run", "start"]
