FROM node:20-slim

WORKDIR /app

# Copy package files and install dependencies
COPY package*.json ./
RUN npm install && npm install @rollup/rollup-linux-x64-gnu

# Copy project files
COPY . .

# Expose Vite's default dev port
EXPOSE 5173

# Run Vite with --host to allow access from outside the container
CMD ["npm", "run", "dev", "--", "--host"]
