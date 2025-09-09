const express = require('express')
const db = require('../db/models')
const { User } = require('../db/models')
const app = express()
const PORT = 3000

app.use(express.json())

app.get('/users', async (req, res) => {
    try {
        const users = await User.findAll({attributes: ['user_name', 'edad']})
        res.status(200).json(users)
    } catch (error) {
        res.status(500).json({message: "Error en el servidor"})
    }
})

app.get('/users/:id', async (req, res) => {
    try {
        const id = req.params.id
        const user = await User.findByPk(id, {attributes: ['user_name', 'edad']})
        if (!user){
            res.status(404).json({message: "Usuario no encontrado"})
        }
        res.status(200).json(user)
    } catch (error) {
        res.status(500).json({message: "Error en el servidor"})
    }
})

app.post('/users', async (req, res) => {
    const { user_name, edad } = req.body
    const enabled = true
    try {
        const user = await User.create({
            user_name,
            edad,
            enabled
        })
        res.status(201).json({message: 'Usuario creado con exito!'})
    } catch (error) {
        res.status(500).json({message: "Error en el servidor"})
    }
})

app.put('/users/:id', async (req, res) => {
  try {
    const id = req.params.id
    const { user_name, edad, enabled } = req.body

    const user = await User.findByPk(id)
    if (!user) {
      return res.status(404).json({ message: "Usuario no encontrado" })
    }

    if (user_name !== undefined) user.user_name = user_name
    if (edad !== undefined) user.edad = edad
    if (enabled !== undefined) user.enabled = enabled

    await user.save()
    res.status(200).json(user)
  } catch (error) {
    res.status(500).json({ message: "Error en el servidor" })
  }
})

// Borrado suave (soft-delete)
app.delete('/users/:id', async (req, res) => {
  try {
    const id = req.params.id
    const user = await User.findByPk(id)
    if (!user) {
      return res.status(404).json({ message: "Usuario no encontrado" })
    }
    user.enabled = false
    await user.save()
    return res.status(200).json({ message: 'Usuario deshabilitado' })
  } catch (error) {
    res.status(500).json({ message: "Error en el servidor" })
  }
})

app.listen(PORT, async () => {
    console.log('Servidor corriendo en el puerto ' + PORT)
    await db.sequelize.sync()
})