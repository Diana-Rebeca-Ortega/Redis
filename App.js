const redis = require('redis');
const mysql = require ('mysql2/promise');

//COFIGURACIONES DE INICIAR SESIOS
const redisConfig ={
    password : 'rO3QCl43XO8Wp4N9CdNUsUuJA52rjmMW',
    socket :{
            host :'steel-chief-debt-17752.db.redis.io',
            port: 14696
    }
};

const mysqlConfig = {
    host: 'localhost',
    user: 'root',
    password: '1819diana',
    database: 'taller_redis'
}

async function obtenerProductos(){
    //CONEXIONES A CLIENTES
    const redisClient = redis.createClient(redisConfig);
    let mysqlConnection;
    try{
        await redisClient.connect();
        console.log('Conedion con redis');
        mysqlConnection = await mysql.createConnection(mysqlConfig);
        console.log('Conecion a bas')
    }catch(error){
        console.log('fallo:', error.message)
    }


    //CONSULTA REDIS
    const cacheKey = 'productos:todos';
    console.time('Tiempo de ejecucion');

    const cacheData = await redisClient.get(cacheKey);
    if(cacheData){
        console.log('Datos obtenidos de cache:', cacheData);
        console.timeEnd('Tiempo de ejecucuon');
        await redisClient.disconnect();
        await mysqlConnection.end();
        return;
    }

    //CONSULTA BD
    console.log('Datos no encontrados no cache, consultando BD');
    const [productos] = await mysqlConnection.query('SELECT * FROM productos');
    console.log ('Datos encontrados en BD:', productos);
    console.timeEnd('Tiempo de ejecucion');

    //ENVIO DE DATOS A REDIS 
    await redisClient.set(cacheKey, JSON.stringify(productos), {
    EX:15
    });

await redisClient.disconnect();
await mysqlConnection.end();
return;
}

obtenerProductos();