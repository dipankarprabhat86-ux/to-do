
import express, { Request, Response } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import User from '../models/User'
import authMiddleware from '../middleware/authMiddleware'

const router = express.Router()

// Register a new user
router.post('/register', async (req: Request, res: Response) => {
  try {
    const { name, email, password } = req.body

    if (!name || !email || !password) {
      return res.status(400).json({
        message: 'Name, email, and password are required',
      })
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: 'Password must be at least 8 characters long',
      })
    }

    const normalizedEmail = email.trim().toLowerCase()

    const existingUser = await User.findOne({
      email: normalizedEmail,
    })

    if (existingUser) {
      return res.status(409).json({
        message: 'Email is already registered',
      })
    }

    // Hash the password before saving
    const hashedPassword = await bcrypt.hash(password, 10)

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
    })

    const secret = process.env.JWT_SECRET

    if (!secret) {
      return res.status(500).json({
        message: 'JWT secret is not configured',
      })
    }

    const token = jwt.sign(
      { userId: user._id.toString() },
      secret,
      { expiresIn: '7d' }
    )

    return res.status(201).json({
      message: 'Registration successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    })
  } catch (error) {
    console.error('Registration error:', error)

    return res.status(500).json({
      message: 'Registration failed',
    })
  }
})

// Login an existing user
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({
        message: 'Email and password are required',
      })
    }

    const normalizedEmail = email.trim().toLowerCase()

    const user = await User.findOne({
      email: normalizedEmail,
    })

    if (!user) {
      return res.status(401).json({
        message: 'Invalid email or password',
      })
    }

    const isPasswordValid = await bcrypt.compare(
      password,
      user.password
    )

    if (!isPasswordValid) {
      return res.status(401).json({
        message: 'Invalid email or password',
      })
    }

    const secret = process.env.JWT_SECRET

    if (!secret) {
      return res.status(500).json({
        message: 'JWT secret is not configured',
      })
    }

    const token = jwt.sign(
      { userId: user._id.toString() },
      secret,
      { expiresIn: '7d' }
    )

    return res.status(200).json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    })
  } catch (error) {
    console.error('Login error:', error)

    return res.status(500).json({
      message: 'Login failed',
    })
  }
})
// Update the logged-in user's profile
router.patch('/profile', authMiddleware, async (req: Request, res: Response) => {
  try {
    const { name } = req.body

    if (!name || !name.trim()) {
      return res.status(400).json({
        message: 'Name is required',
      })
    }

    const user = await User.findById(req.userId)

    if (!user) {
      return res.status(404).json({
        message: 'User not found',
      })
    }

    user.name = name.trim()
    await user.save()

    return res.status(200).json({
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    })
  } catch (error) {
    console.error('Profile update error:', error)

    return res.status(500).json({
      message: 'Failed to update profile',
    })
  }
})

// Change the logged-in user's password
router.patch(
  '/change-password',
  authMiddleware,
  async (req: Request, res: Response) => {
    try {
      const { currentPassword, newPassword } = req.body

      if (!currentPassword || !newPassword) {
        return res.status(400).json({
          message: 'Current and new passwords are required',
        })
      }

      if (newPassword.length < 8) {
        return res.status(400).json({
          message: 'New password must be at least 8 characters long',
        })
      }

      const user = await User.findById(req.userId)

      if (!user) {
        return res.status(404).json({
          message: 'User not found',
        })
      }

      const isPasswordValid = await bcrypt.compare(
        currentPassword,
        user.password
      )

      if (!isPasswordValid) {
        return res.status(401).json({
          message: 'Current password is incorrect',
        })
      }

      const hashedPassword = await bcrypt.hash(newPassword, 10)

      user.password = hashedPassword
      await user.save()

      return res.status(200).json({
        message: 'Password changed successfully',
      })
    } catch (error) {
      console.error('Change password error:', error)

      return res.status(500).json({
        message: 'Failed to change password',
      })
    }
  }
)
export default router
