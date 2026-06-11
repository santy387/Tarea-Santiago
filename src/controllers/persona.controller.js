const { sql, connectDB } = require("../config/db");

// -----------------------------------------------------------------------------------------
// PASO 1: OBTENER TODAS LAS PERSONAS
// Aquí hacemos un SELECT que trae todos los datos de la tabla Personas.
// Usamos "LEFT JOIN" con PrioridadesAtencion para traer también el nombre de la prioridad
// (Alta, Media, Normal) en lugar de solo traer el número (1, 2 o 3).
// -----------------------------------------------------------------------------------------
const getPersonas = async (req, res) => {
    try {
        const pool = await sql.connect(); // Nos conectamos a la base de datos
        const result = await pool.request().query(`
            SELECT p.Id, p.Nombre, p.Apellido, p.Cedula, p.PrioridadId, pr.Nombre as PrioridadNombre
            FROM Personas p
            LEFT JOIN PrioridadesAtencion pr ON p.PrioridadId = pr.Id
        `);
        res.json(result.recordset); // Devolvemos los datos en formato JSON al frontend
    } catch (error) {
        res.status(500).send({ message: "Error al obtener personas", error: error.message });
    }
};

// -----------------------------------------------------------------------------------------
// PASO 2: OBTENER UNA PERSONA POR SU ID
// Funciona igual que el anterior, pero filtramos por un "Id" específico usando el WHERE.
// -----------------------------------------------------------------------------------------
const getPersonaById = async (req, res) => {
    try {
        const { id } = req.params; // Sacamos el ID que viene en la URL de la petición
        const pool = await sql.connect();
        const result = await pool.request()
            .input("Id", sql.Int, id) // Le pasamos el parámetro de forma segura para evitar inyecciones SQL
            .query(`
                SELECT p.Id, p.Nombre, p.Apellido, p.Cedula, p.PrioridadId, pr.Nombre as PrioridadNombre
                FROM Personas p
                LEFT JOIN PrioridadesAtencion pr ON p.PrioridadId = pr.Id
                WHERE p.Id = @Id
            `);
        
        if (result.recordset.length === 0) {
            return res.status(404).json({ message: "Persona no encontrada" });
        }
        res.json(result.recordset[0]);
    } catch (error) {
        res.status(500).send({ message: "Error al obtener persona", error: error.message });
    }
};

// -----------------------------------------------------------------------------------------
// PASO 3: CREAR UNA NUEVA PERSONA
// Recibimos los datos del formulario (Nombre, Apellido, Cedula, PrioridadId).
// Si el usuario NO seleccionó una prioridad, buscamos automáticamente cuál es el ID
// de la prioridad "Normal" para asignársela por defecto, cumpliendo con el requerimiento.
// -----------------------------------------------------------------------------------------
const createPersona = async (req, res) => {
    try {
        const { Nombre, Apellido, Cedula, PrioridadId } = req.body;
        const pool = await sql.connect();
        
        let prioridadFinal = PrioridadId;
        // Lógica de "Si no se selecciona, usar Normal"
        if (!prioridadFinal) {
            const resultPrioridad = await pool.request().query("SELECT TOP 1 Id FROM PrioridadesAtencion WHERE Nombre = 'Normal'");
            if (resultPrioridad.recordset.length > 0) {
                prioridadFinal = resultPrioridad.recordset[0].Id;
            }
        }

        // Ejecutamos el INSERT con los datos recibidos
        await pool.request()
            .input("Nombre", sql.NVarChar, Nombre)
            .input("Apellido", sql.NVarChar, Apellido)
            .input("Cedula", sql.NVarChar, Cedula)
            .input("PrioridadId", sql.Int, prioridadFinal)
            .query(`
                INSERT INTO Personas (Nombre, Apellido, Cedula, PrioridadId) 
                VALUES (@Nombre, @Apellido, @Cedula, @PrioridadId)
            `);
        res.status(201).json({ message: "Persona creada exitosamente" });
    } catch (error) {
        res.status(500).send({ message: "Error al crear persona", error: error.message });
    }
};

// -----------------------------------------------------------------------------------------
// PASO 4: ACTUALIZAR PERSONA
// Busca a la persona por su ID y actualiza sus campos con la sentencia UPDATE.
// -----------------------------------------------------------------------------------------
const updatePersona = async (req, res) => {
    try {
        const { id } = req.params;
        const { Nombre, Apellido, Cedula, PrioridadId } = req.body;
        const pool = await sql.connect();
        
        const result = await pool.request()
            .input("Id", sql.Int, id)
            .input("Nombre", sql.NVarChar, Nombre)
            .input("Apellido", sql.NVarChar, Apellido)
            .input("Cedula", sql.NVarChar, Cedula)
            .input("PrioridadId", sql.Int, PrioridadId)
            .query(`
                UPDATE Personas 
                SET Nombre = @Nombre, Apellido = @Apellido, Cedula = @Cedula, PrioridadId = @PrioridadId
                WHERE Id = @Id
            `);
            
        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({ message: "Persona no encontrada" });
        }
        res.json({ message: "Persona actualizada exitosamente" });
    } catch (error) {
        res.status(500).send({ message: "Error al actualizar persona", error: error.message });
    }
};

// -----------------------------------------------------------------------------------------
// PASO 5: ELIMINAR PERSONA
// Borra el registro haciendo un DELETE usando el ID como referencia.
// -----------------------------------------------------------------------------------------
const deletePersona = async (req, res) => {
    try {
        const { id } = req.params;
        const pool = await sql.connect();
        const result = await pool.request()
            .input("Id", sql.Int, id)
            .query("DELETE FROM Personas WHERE Id = @Id");
            
        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({ message: "Persona no encontrada" });
        }
        res.json({ message: "Persona eliminada exitosamente" });
    } catch (error) {
        res.status(500).send({ message: "Error al eliminar persona", error: error.message });
    }
};

// -----------------------------------------------------------------------------------------
// PASO 6: OBTENER LISTA DE PRIORIDADES
// Endpoint solicitado: GET /api/persona/prioridades
// Simplemente hace un SELECT * a la tabla PrioridadesAtencion para que el frontend
// pueda mostrar el menú desplegable (Select).
// -----------------------------------------------------------------------------------------
const getPrioridades = async (req, res) => {
    try {
        const pool = await sql.connect();
        const result = await pool.request().query("SELECT * FROM PrioridadesAtencion");
        res.json(result.recordset);
    } catch (error) {
        res.status(500).send({ message: "Error al obtener prioridades", error: error.message });
    }
};

module.exports = {
    getPersonas,
    getPersonaById,
    createPersona,
    updatePersona,
    deletePersona,
    getPrioridades
};
