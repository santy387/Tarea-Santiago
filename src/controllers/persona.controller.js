const { sql, connectDB } = require("../config/db");

// Obtener todas las personas
const getPersonas = async (req, res) => {
    try {
        const pool = await sql.connect();
        const result = await pool.request().query(`
            SELECT p.Id, p.Nombre, p.Apellido, p.Cedula, p.PrioridadId, pr.Nombre as PrioridadNombre
            FROM Personas p
            LEFT JOIN PrioridadesAtencion pr ON p.PrioridadId = pr.Id
        `);
        res.json(result.recordset);
    } catch (error) {
        res.status(500).send({ message: "Error al obtener personas", error: error.message });
    }
};

// Obtener una persona por ID
const getPersonaById = async (req, res) => {
    try {
        const { id } = req.params;
        const pool = await sql.connect();
        const result = await pool.request()
            .input("Id", sql.Int, id)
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

// Crear nueva persona
const createPersona = async (req, res) => {
    try {
        const { Nombre, Apellido, Cedula, PrioridadId } = req.body;
        const pool = await sql.connect();
        
        // Si PrioridadId no viene, buscamos el ID de "Normal"
        let prioridadFinal = PrioridadId;
        if (!prioridadFinal) {
            const resultPrioridad = await pool.request().query("SELECT TOP 1 Id FROM PrioridadesAtencion WHERE Nombre = 'Normal'");
            if (resultPrioridad.recordset.length > 0) {
                prioridadFinal = resultPrioridad.recordset[0].Id;
            }
        }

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

// Actualizar persona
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

// Eliminar persona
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

// Endpoint GET /api/persona/prioridades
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
