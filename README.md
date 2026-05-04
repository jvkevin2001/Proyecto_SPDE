# Proyecto_SPDE

Este es el repositorio del Frontend para el Proyecto SPDE.

## 🚀 Cómo levantar el proyecto con Docker (Para Desarrollo)

Para hacer que el entorno de desarrollo sea lo más sencillo posible y no tener que instalar dependencias localmente, usamos Docker. Sigue estos simples pasos para levantar el proyecto:

### Prerrequisitos
- Tener [Docker Desktop](https://www.docker.com/products/docker-desktop/) instalado y ejecutándose en tu computadora.

### Pasos para iniciar

1. Abre tu terminal y ubícate en la raíz de este proyecto (donde se encuentra el archivo `docker-compose.yml`).
2. Ejecuta el siguiente comando para construir la imagen y levantar el contenedor en segundo plano:

   ```bash
   docker-compose up -d --build
   ```

   *(Nota: La primera vez que lo corras puede tardar un par de minutos porque descargará la imagen de Node e instalará los paquetes de `npm` internamente).*

3. ¡Listo! Una vez que termine, abre tu navegador y entra a:
   👉 **[http://localhost:8080](http://localhost:8080)**

### 💡 Comandos útiles

- **Ver los logs en tiempo real** (para ver errores o mensajes de Vite):
  ```bash
  docker logs -f spde-frontend
  ```
- **Detener el contenedor** (cuando dejes de trabajar):
  ```bash
  docker-compose down
  ```
- **Reiniciar el proyecto forzando una reconstrucción** (útil si se añadieron nuevas dependencias al `package.json`):
  ```bash
  docker-compose down
  docker-compose up -d --build
  ```

---
*Cualquier problema al levantar el entorno, verifica que el puerto 8080 no esté siendo utilizado por otra aplicación en tu computadora.*
