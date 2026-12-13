FROM node:22-slim
WORKDIR /app

# On installe d'abord les dépendances (meilleure utilisation du cache Docker)
COPY package.json package-lock.json* ./
COPY backend-rest/package.json backend-rest/
COPY backend-graphql/package.json backend-graphql/
COPY frontend/package.json frontend/
RUN npm install

COPY . .
EXPOSE 5173 4000 4001
CMD ["npm", "run", "dev"]
