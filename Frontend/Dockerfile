FROM node:22-alpine

# Set the working directory in the container
WORKDIR /app

# Copy package.json and package-lock.json to the working directory
COPY package*.json ./

# Install the dependencies
RUN npm install

# Copy the rest of the application code
COPY . .

# Expose the port that Vite uses (default is 5173 or 3000, Vite usually defaults to 5173, but we'll expose both just in case)
EXPOSE 8080

# Command to run the Vite development server with host flag to allow external connections
CMD ["npm", "run", "dev", "--", "--host"]
