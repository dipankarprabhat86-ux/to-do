
import express from 'express'
import Task from '../models/Task'
import authMiddleware from '../middleware/authMiddleware'

const router = express.Router()

// Require authentication for every task route
router.use(authMiddleware)

// GET all tasks belonging to the logged-in user
router.get('/', async (req, res) => {
  try {
    const tasks = await Task.find({
      user: req.userId,
    }).sort({ createdAt: -1 })

    return res.json(tasks)
  } catch (error) {
    return res.status(500).json({
      message: 'Failed to fetch tasks',
    })
  }
})

// CREATE a task for the logged-in user
router.post('/', async (req, res) => {
  try {
    const {
      title,
      completed,
      priority,
      category,
      description,
      dueDate,
    } = req.body

    const task = await Task.create({
      title,
      completed,
      priority,
      category,
      description,
      dueDate,
      user: req.userId,
    })

    return res.status(201).json(task)
  } catch (error) {
    return res.status(400).json({
      message: 'Failed to create task',
    })
  }
})

// UPDATE only a task belonging to the logged-in user
router.put('/:id', async (req, res) => {
  try {
    const {
      title,
      completed,
      priority,
      category,
      description,
      dueDate,
    } = req.body

    const task = await Task.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.userId,
      },
      {
        title,
        completed,
        priority,
        category,
        description,
        dueDate,
      },
      {
        new: true,
        runValidators: true,
      }
    )

    if (!task) {
      return res.status(404).json({
        message: 'Task not found',
      })
    }

    return res.json(task)
  } catch (error) {
    return res.status(400).json({
      message: 'Failed to update task',
    })
  }
})

// DELETE only a task belonging to the logged-in user
router.delete('/:id', async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      user: req.userId,
    })

    if (!task) {
      return res.status(404).json({
        message: 'Task not found',
      })
    }

    return res.json({
      message: 'Task deleted successfully',
    })
  } catch (error) {
    return res.status(400).json({
      message: 'Failed to delete task',
    })
  }
})

export default router
