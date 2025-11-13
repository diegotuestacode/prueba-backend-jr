
# Crear cita Rimac

Api para crear citas medicas y obtener una cita. Aplicando clean arquitecture. Pequenia documentacion en open api.



## Requisitos previos:

**Node.js:** Versión 20

**AWS CLI:** Configurar sus llaves de su usuario de AWS. Instalar globalmente
```bash
  npm install -g aws-cli
```

**Serverless Framework:** Globalmente instalado
```bash
  npm install -g serverless@3
```


## Instalar dependencias

Install with npm

```bash
  npm install
```
## Compilar 
```bash
  npm run build
```

## Compilar y Deploy
```bash
  npm run deploy
```

## API Reference

#### Ejemplo para obtener cita

```http
  GET {ruta-deploy}/dev/appointments/{insuredId}
```

| Parameter | Type     | Description                |
| :-------- | :------- | :------------------------- |
| `insuredId` | `string` | **Required**. |

#### Para guardar cita

```http
  POST {ruta-deploy}/dev/appointments
```

| Body (JSON) | Type     | Description                       |
| :-------- | :------- | :-------------------------------- |
| `insuredId`      | `string` | **Required**. |
| `scheduleId`      | `number` | **Required**. |
| `countryISO`      | `string` | **Required**. (PE-CL) |




## Links deploy

[Docu API REST](https://0zw4xs19je.execute-api.us-east-1.amazonaws.com/dev/doc)

#### Link API

```http
  https://0zw4xs19je.execute-api.us-east-1.amazonaws.com/dev/appointments
```
[Link Repo](https://github.com/diegotuestacode/prueba-backend-jr)




