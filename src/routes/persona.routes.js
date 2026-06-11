const express = require("express");
const { getPersonas, getPersonaById, createPersona, updatePersona, deletePersona, getPrioridades } = require("../controllers/persona.controller");

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Personas
 *   description: Endpoints para gestionar personas y sus prioridades
 */

/**
 * @swagger
 * /api/persona/prioridades:
 *   get:
 *     summary: Obtiene la lista de prioridades
 *     tags: [Personas]
 *     responses:
 *       200:
 *         description: Lista de prioridades de atención obtenida exitosamente.
 */
router.get("/prioridades", getPrioridades);

/**
 * @swagger
 * /api/persona:
 *   get:
 *     summary: Obtiene todas las personas
 *     tags: [Personas]
 *     responses:
 *       200:
 *         description: Lista de personas obtenida exitosamente.
 */
router.get("/", getPersonas);

/**
 * @swagger
 * /api/persona/{id}:
 *   get:
 *     summary: Obtiene una persona por ID
 *     tags: [Personas]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Persona encontrada.
 */
router.get("/:id", getPersonaById);

/**
 * @swagger
 * /api/persona:
 *   post:
 *     summary: Crea una nueva persona
 *     tags: [Personas]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               Nombre:
 *                 type: string
 *               Apellido:
 *                 type: string
 *               Cedula:
 *                 type: string
 *               PrioridadId:
 *                 type: integer
 *     responses:
 *       201:
 *         description: Persona creada exitosamente.
 */
router.post("/", createPersona);

/**
 * @swagger
 * /api/persona/{id}:
 *   put:
 *     summary: Actualiza una persona existente
 *     tags: [Personas]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               Nombre:
 *                 type: string
 *               Apellido:
 *                 type: string
 *               Cedula:
 *                 type: string
 *               PrioridadId:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Persona actualizada exitosamente.
 */
router.put("/:id", updatePersona);

/**
 * @swagger
 * /api/persona/{id}:
 *   delete:
 *     summary: Elimina una persona
 *     tags: [Personas]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Persona eliminada exitosamente.
 */
router.delete("/:id", deletePersona);

module.exports = router;
