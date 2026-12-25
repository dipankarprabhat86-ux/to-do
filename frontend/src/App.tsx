import { useState, useEffect } from 'react'
import {
  getTasks,
  createTask,
  updateTask,
  deleteTask as deleteTaskApi,
} from './services/taskApi'
import {
  loginUser,
  registerUser,
  saveToken,
  getToken,
  removeToken,
  updateProfile,
  changePassword,
} from './services/authApi'

import type { Task } from './services/taskApi'


import type { AuthUser } from './services/authApi'

function App() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function restoreSession() {
      const token = getToken()
      const savedUser = localStorage.getItem('taskflow_user')

      if (!token || !savedUser) {
        setLoading(false)
        return
      }

      try {
        const parsedUser: AuthUser = JSON.parse(savedUser)

        setUser(parsedUser)

        const data = await getTasks()
        setTasks(data)
      } catch {
        removeToken()
        localStorage.removeItem('taskflow_user')

        setUser(null)
        setTasks([])

        setError('Session expired. Please log in again.')
      } finally {
        setLoading(false)
      }
    }

    restoreSession()
  }, [])

  const [filter, setFilter] = useState('All Tasks')
  const [searchQuery, setSearchQuery] = useState('')
  const [showInput, setShowInput] = useState(false)

  // Add Task form fields
  const [newTask, setNewTask] = useState('')
  const [newPriority, setNewPriority] =
    useState<'High' | 'Medium' | 'Low'>('Medium')
  const [newCategory, setNewCategory] = useState('Personal')
  const [newDescription, setNewDescription] = useState('')
  const [newDueDate, setNewDueDate] = useState('')

  // Edit task state
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editTitle, setEditTitle] = useState('')
  const [editPriority, setEditPriority] =
    useState<'High' | 'Medium' | 'Low'>('Medium')
  const [editCategory, setEditCategory] = useState('Personal')
  const [editDescription, setEditDescription] = useState('')
  const [editDueDate, setEditDueDate] = useState('')

  const completed = tasks.filter(task => task.completed).length

  const today = new Date().toISOString().split('T')[0]

  const filteredTasks = tasks.filter(task => {
    // Sidebar filter
    if (filter === 'Today' && (task.completed || task.dueDate !== today)) {
      return false
    }

    if (filter === 'Completed' && !task.completed) {
      return false
    }

    // Search by title, description, or category
    const query = searchQuery.toLowerCase()

    const matchesSearch =
      task.title.toLowerCase().includes(query) ||
      task.description.toLowerCase().includes(query) ||
      task.category.toLowerCase().includes(query)

    return matchesSearch
  })
  // Authentication state
  const [user, setUser] = useState<AuthUser | null>(null)
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login')
  const [authName, setAuthName] = useState('')
  const [authEmail, setAuthEmail] = useState('')
  const [authPassword, setAuthPassword] = useState('')
  const [authLoading, setAuthLoading] = useState(false)
  const [showProfile, setShowProfile] = useState(false)
  const [profileName, setProfileName] = useState('')
  const [profileLoading, setProfileLoading] = useState(false)
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordMessage, setPasswordMessage] = useState('')
  const [passwordLoading, setPasswordLoading] = useState(false)

  async function handleAuthSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault()

    setError('')
    setAuthLoading(true)

    try {
      const response =
        authMode === 'register'
          ? await registerUser(
            authName,
            authEmail,
            authPassword
          )
          : await loginUser(
            authEmail,
            authPassword
          )

      // Save authentication details
      saveToken(response.token)

      localStorage.setItem(
        'taskflow_user',
        JSON.stringify(response.user)
      )

      setUser(response.user)

      // Load only this user's tasks
      setLoading(true)
      setTasks([])

      const data = await getTasks()
      setTasks(data)

      setAuthPassword('')
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Authentication failed'
      )
    } finally {
      setAuthLoading(false)
      setLoading(false)
    }
  }

  function handleLogout() {
    removeToken()
    localStorage.removeItem('taskflow_user')

    setUser(null)
    setTasks([])
    setError('')
    setShowInput(false)
    setEditingId(null)
    setSearchQuery('')
    setFilter('All Tasks')
  }
  async function handleProfileSave(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault()

    if (!profileName.trim()) {
      setError('Name cannot be empty.')
      return
    }

    setProfileLoading(true)
    setError('')

    try {
      const updatedUser = await updateProfile(profileName)

      setUser(updatedUser)

      localStorage.setItem(
        'taskflow_user',
        JSON.stringify(updatedUser)
      )

      setShowProfile(false)
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Failed to update profile.'
      )
    } finally {
      setProfileLoading(false)
    }
  }

  async function handlePasswordChange(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault()

    setPasswordMessage('')

    if (newPassword.length < 8) {
      setPasswordMessage('Password must be at least 8 characters.')
      return
    }

    if (newPassword !== confirmPassword) {
      setPasswordMessage('New passwords do not match.')
      return
    }

    setPasswordLoading(true)

    try {
      const response = await changePassword(
        currentPassword,
        newPassword
      )

      setPasswordMessage(response.message)
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (error) {
      setPasswordMessage(
        error instanceof Error
          ? error.message
          : 'Failed to change password.'
      )
    } finally {
      setPasswordLoading(false)
    }
  }

  async function addTask() {
    if (!newTask.trim()) return

    try {
      const task = await createTask({
        title: newTask.trim(),
        completed: false,
        priority: newPriority,
        category: newCategory,
        description: newDescription.trim(),
        dueDate: newDueDate,
      })

      setTasks([...tasks, task])

      setNewTask('')
      setNewPriority('Medium')
      setNewCategory('Personal')
      setNewDescription('')
      setNewDueDate('')
      setShowInput(false)
    } catch {
      setError('Failed to create task.')
    }
  }

  async function toggleTask(id: string) {
    const task = tasks.find(task => task._id === id)

    if (!task) return

    try {
      const updatedTask = await updateTask(id, {
        completed: !task.completed,
      })

      setTasks(tasks.map(task =>
        task._id === id ? updatedTask : task
      ))
    } catch {
      setError('Failed to update task.')
    }
  }

  function startEditing(task: Task) {
    setEditingId(task._id)
    setEditTitle(task.title)
    setEditPriority(task.priority)
    setEditCategory(task.category)
    setEditDescription(task.description)
    setEditDueDate(task.dueDate ?? '')
  }

  async function saveEdit(id: string) {
    if (!editTitle.trim()) return

    try {
      const updatedTask = await updateTask(id, {
        title: editTitle.trim(),
        priority: editPriority,
        category: editCategory,
        description: editDescription.trim(),
        dueDate: editDueDate,
      })

      setTasks(tasks.map(task =>
        task._id === id ? updatedTask : task
      ))

      setEditingId(null)
      setEditTitle('')
      setEditDescription('')
      setEditDueDate('')
    } catch {
      setError('Failed to save task changes.')
    }
  }

  async function deleteTask(id: string) {
    const confirmed = window.confirm(
      'Are you sure you want to delete this task?'
    )

    if (!confirmed) return

    try {
      await deleteTaskApi(id)

      setTasks(tasks.filter(task => task._id !== id))

      if (editingId === id) {
        setEditingId(null)
        setEditTitle('')
      }
    } catch {
      setError('Failed to delete task.')
    }
  }

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0b0d14] px-4 text-white">
        <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#121520] p-8">

          <h1 className="mb-2 text-3xl font-bold">
            <span className="text-violet-400">✦</span> TaskFlow
          </h1>

          <p className="mb-8 text-gray-400">
            {authMode === 'login'
              ? 'Welcome back! Log in to your workspace.'
              : 'Create an account to organize your tasks.'}
          </p>

          <form onSubmit={handleAuthSubmit} className="space-y-5">

            {authMode === 'register' && (
              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  Name
                </label>

                <input
                  required
                  value={authName}
                  onChange={event =>
                    setAuthName(event.target.value)
                  }
                  placeholder="Your name"
                  className="w-full rounded-xl border border-white/10 bg-[#0b0d14] px-4 py-3 outline-none focus:border-violet-500"
                />
              </div>
            )}

            <div>
              <label className="mb-2 block text-sm text-gray-300">
                Email
              </label>

              <input
                required
                type="email"
                value={authEmail}
                onChange={event =>
                  setAuthEmail(event.target.value)
                }
                placeholder="you@example.com"
                className="w-full rounded-xl border border-white/10 bg-[#0b0d14] px-4 py-3 outline-none focus:border-violet-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-gray-300">
                Password
              </label>

              <input
                required
                type="password"
                minLength={8}
                value={authPassword}
                onChange={event =>
                  setAuthPassword(event.target.value)
                }
                placeholder="At least 8 characters"
                className="w-full rounded-xl border border-white/10 bg-[#0b0d14] px-4 py-3 outline-none focus:border-violet-500"
              />
            </div>

            {error && (
              <p className="rounded-xl bg-red-500/10 p-3 text-sm text-red-400">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full rounded-xl bg-violet-600 px-5 py-3 font-medium hover:bg-violet-500 disabled:opacity-50"
            >
              {authLoading
                ? 'Please wait...'
                : authMode === 'login'
                  ? 'Login'
                  : 'Create Account'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-400">
            {authMode === 'login'
              ? "Don't have an account?"
              : 'Already have an account?'}
          </p>

          <button
            onClick={() => {
              setAuthMode(
                authMode === 'login'
                  ? 'register'
                  : 'login'
              )
              setError('')
            }}
            className="mt-2 w-full text-center text-violet-400 hover:text-violet-300"
          >
            {authMode === 'login'
              ? 'Register here'
              : 'Login here'}
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0b0d14] text-white md:flex">

      {/* Sidebar */}
      <aside className="w-full border-b border-white/10 bg-[#10121b] p-6 md:min-h-screen md:w-64 md:border-b-0 md:border-r">

        <h1 className="mb-10 text-2xl font-bold">
          <span className="text-violet-400">✦</span> TaskFlow
        </h1>

        <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-gray-500">
          Workspace
        </p>

        <nav className="space-y-2">
          {['All Tasks', 'Today', 'Completed'].map(item => (
            <button
              key={item}
              onClick={() => setFilter(item)}
              className={`w-full rounded-xl px-4 py-3 text-left transition ${filter === item
                ? 'bg-violet-600 text-white'
                : 'text-gray-400 hover:bg-white/5 hover:text-white'
                }`}
            >
              {item === 'All Tasks' ? '▦' : item === 'Today' ? '◷' : '✓'}
              <span className="ml-3">{item}</span>
            </button>
          ))}
        </nav>

        <div className="mt-10 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <p className="text-sm text-gray-400">Your progress</p>

          <p className="mt-2 text-2xl font-bold">
            {completed}/{tasks.length}
          </p>

          <div className="mt-3 h-2 overflow-hidden rounded-full bg-gray-800">
            <div
              className="h-full rounded-full bg-violet-500 transition-all"
              style={{
                width: `${tasks.length ? completed / tasks.length * 100 : 0}%`,
              }}
            />
          </div>

          <p className="mt-2 text-xs text-gray-500">
            Tasks completed
          </p>
        </div>
      </aside>

      {/* Main Dashboard */}
      <main className="flex-1 p-6 md:p-10">

        <header className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-gray-500">MY WORKSPACE</p>

            <h2 className="mt-2 text-3xl font-bold">
              {filter}
            </h2>

            <p className="mt-2 text-gray-400">
              Stay organized and get things done.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-gray-300">
              Welcome, {user.name}
            </span>
            <button
              onClick={() => {
                setProfileName(user.name)
                setShowProfile(true)
                setError('')
              }}
              className="rounded-lg bg-violet-500/10 px-4 py-2 text-violet-300 hover:bg-violet-500/20"
            >
              Profile
            </button>
            <button
              onClick={handleLogout}
              className="rounded-lg bg-red-500/20 px-4 py-2 text-red-300 hover:bg-red-500/30"
            >
              Logout
            </button>

            <button
              onClick={() => setShowInput(true)}
              className="rounded-lg bg-violet-600 px-4 py-2 text-white hover:bg-violet-700"
            >
              + Add Task
            </button>
          </div>
        </header>

        {/* Profile Settings */}
        {showProfile && (
          <div className="mb-8 rounded-2xl border border-white/10 bg-[#121520] p-6">
            <h3 className="mb-4 text-xl font-semibold">
              Profile Settings
            </h3>

            <form onSubmit={handleProfileSave} className="space-y-4">
              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  Name
                </label>

                <input
                  value={profileName}
                  onChange={event => setProfileName(event.target.value)}
                  required
                  className="w-full rounded-xl border border-white/10 bg-[#0b0d14] px-4 py-3 outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  Email
                </label>

                <input
                  value={user.email}
                  disabled
                  className="w-full rounded-xl border border-white/10 bg-[#0b0d14] px-4 py-3 text-gray-500"
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={profileLoading}
                  className="rounded-xl bg-violet-600 px-5 py-3 hover:bg-violet-500 disabled:opacity-50"
                >
                  {profileLoading ? 'Saving...' : 'Save Profile'}
                </button>

                <button
                  type="button"
                  onClick={() => setShowProfile(false)}
                  className="rounded-xl border border-white/10 px-5 py-3 text-gray-300 hover:bg-white/5"
                >
                  Cancel
                </button>
              </div>
            </form>
            <div className="mt-8 border-t border-white/10 pt-6">
              <h3 className="mb-4 text-lg font-semibold">
                Change Password
              </h3>

              <form onSubmit={handlePasswordChange} className="space-y-4">
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={event => setCurrentPassword(event.target.value)}
                  placeholder="Current password"
                  className="w-full rounded-xl border border-white/10 bg-[#0b0d14] px-4 py-3 outline-none focus:border-violet-500"
                />

                <input
                  type="password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={event => setNewPassword(event.target.value)}
                  placeholder="New password (at least 8 characters)"
                  className="w-full rounded-xl border border-white/10 bg-[#0b0d14] px-4 py-3 outline-none focus:border-violet-500"
                />

                <input
                  type="password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={event => setConfirmPassword(event.target.value)}
                  placeholder="Confirm new password"
                  className="w-full rounded-xl border border-white/10 bg-[#0b0d14] px-4 py-3 outline-none focus:border-violet-500"
                />

                {passwordMessage && (
                  <p className="rounded-xl bg-violet-500/10 p-3 text-sm text-violet-300">
                    {passwordMessage}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={passwordLoading}
                  className="rounded-xl bg-violet-600 px-5 py-3 hover:bg-violet-500 disabled:opacity-50"
                >
                  {passwordLoading ? 'Updating...' : 'Change Password'}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Statistics */}
        <section className="mb-8 grid gap-4 sm:grid-cols-3">

          <div className="rounded-2xl border border-white/10 bg-[#121520] p-5">
            <p className="text-sm text-gray-400">Total tasks</p>
            <p className="mt-3 text-3xl font-bold">{tasks.length}</p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#121520] p-5">
            <p className="text-sm text-gray-400">Pending</p>
            <p className="mt-3 text-3xl font-bold text-violet-400">
              {tasks.length - completed}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#121520] p-5">
            <p className="text-sm text-gray-400">Completed</p>
            <p className="mt-3 text-3xl font-bold text-emerald-400">
              {completed}
            </p>
          </div>

        </section>

        {/* Add Task Form */}
        {showInput && (
          <form
            onSubmit={event => {
              event.preventDefault()
              addTask()
            }}
            className="mb-8 space-y-5 rounded-2xl border border-white/10 bg-[#121520] p-5 md:p-7"
          >
            <div>
              <h3 className="text-xl font-semibold">Create a new task</h3>
              <p className="mt-1 text-sm text-gray-400">
                Add details to help organize your work.
              </p>
            </div>

            {/* Title */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-300">
                Task Title *
              </label>

              <input
                autoFocus
                required
                value={newTask}
                onChange={event => setNewTask(event.target.value)}
                placeholder="What do you need to do?"
                className="w-full rounded-xl border border-white/10 bg-[#0b0d14] px-4 py-3 outline-none focus:border-violet-500"
              />
            </div>

            {/* Priority and Category */}
            <div className="grid gap-5 sm:grid-cols-2">

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-300">
                  Priority
                </label>

                <select
                  value={newPriority}
                  onChange={event =>
                    setNewPriority(event.target.value as 'High' | 'Medium' | 'Low')
                  }
                  className="w-full rounded-xl border border-white/10 bg-[#0b0d14] px-4 py-3 outline-none focus:border-violet-500"
                >
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-300">
                  Category
                </label>

                <select
                  value={newCategory}
                  onChange={event => setNewCategory(event.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#0b0d14] px-4 py-3 outline-none focus:border-violet-500"
                >
                  <option value="Study">Study</option>
                  <option value="Development">Development</option>
                  <option value="Personal">Personal</option>
                  <option value="Other">Other</option>
                </select>
              </div>

            </div>

            {/* Description */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-300">
                Description
              </label>

              <textarea
                value={newDescription}
                onChange={event => setNewDescription(event.target.value)}
                placeholder="Add more details about this task..."
                rows={3}
                className="w-full resize-y rounded-xl border border-white/10 bg-[#0b0d14] px-4 py-3 outline-none focus:border-violet-500"
              />
            </div>

            {/* Due Date */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-300">
                Due Date
              </label>

              <input
                type="date"
                value={newDueDate}
                onChange={event => setNewDueDate(event.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#0b0d14] px-4 py-3 outline-none focus:border-violet-500 sm:w-auto"
              />
            </div>

            {/* Form Buttons */}
            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                className="rounded-xl bg-violet-600 px-5 py-3 font-medium hover:bg-violet-500"
              >
                Save Task
              </button>

              <button
                type="button"
                onClick={() => setShowInput(false)}
                className="rounded-xl border border-white/10 px-5 py-3 text-gray-300 hover:bg-white/5"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Task Search */}
        <div className="mb-6">
          <input
            type="text"
            value={searchQuery}
            onChange={event => setSearchQuery(event.target.value)}
            placeholder="Search tasks by title, description, or category..."
            className="w-full rounded-xl border border-white/10 bg-[#121520] px-5 py-4 text-white outline-none transition focus:border-violet-500"
          />
        </div>

        {/* Task List */}
        <section className="rounded-2xl border border-white/10 bg-[#121520] p-5 md:p-7">

          <div className="mb-6 flex items-center justify-between">
            <h3 className="text-xl font-semibold">Your tasks</h3>

            <span className="text-sm text-gray-500">
              {filteredTasks.length} tasks
            </span>
          </div>

          <div className="space-y-3">

            {loading && (
              <p className="py-10 text-center text-gray-400">
                Loading tasks...
              </p>
            )}

            {error && (
              <p className="rounded-xl bg-red-500/10 p-4 text-red-400">
                {error}
              </p>
            )}

            {!loading && !error && filteredTasks.map(task => (
              <div
                key={task._id}
                className="flex flex-wrap items-center gap-4 rounded-xl border border-white/5 bg-white/[0.02] p-4 transition hover:border-violet-500/30"
              >

                {/* Complete Button */}
                <button
                  onClick={() => toggleTask(task._id)}
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${task.completed
                    ? 'border-emerald-500 bg-emerald-500 text-white'
                    : 'border-gray-600 hover:border-violet-400'
                    }`}
                  aria-label={task.completed ? 'Mark pending' : 'Complete task'}
                >
                  {task.completed ? '✓' : ''}
                </button>

                {/* Task Details */}
                <div className="min-w-0 flex-1">

                  {editingId === task._id ? (
                    <div className="w-full space-y-4">

                      {/* Title */}
                      <input
                        value={editTitle}
                        onChange={event => setEditTitle(event.target.value)}
                        placeholder="Task title"
                        className="w-full rounded-lg border border-violet-500 bg-[#0b0d14] px-3 py-2 outline-none"
                      />

                      {/* Priority */}
                      <select
                        value={editPriority}
                        onChange={event =>
                          setEditPriority(event.target.value as 'High' | 'Medium' | 'Low')
                        }
                        className="w-full rounded-lg border border-white/10 bg-[#0b0d14] px-3 py-2 outline-none"
                      >
                        <option value="High">High Priority</option>
                        <option value="Medium">Medium Priority</option>
                        <option value="Low">Low Priority</option>
                      </select>

                      {/* Category */}
                      <select
                        value={editCategory}
                        onChange={event => setEditCategory(event.target.value)}
                        className="w-full rounded-lg border border-white/10 bg-[#0b0d14] px-3 py-2 outline-none"
                      >
                        <option value="Study">Study</option>
                        <option value="Development">Development</option>
                        <option value="Personal">Personal</option>
                        <option value="Other">Other</option>
                      </select>

                      {/* Description */}
                      <textarea
                        value={editDescription}
                        onChange={event => setEditDescription(event.target.value)}
                        placeholder="Task description"
                        rows={3}
                        className="w-full rounded-lg border border-white/10 bg-[#0b0d14] px-3 py-2 outline-none"
                      />

                      {/* Due Date */}
                      <input
                        type="date"
                        value={editDueDate}
                        onChange={event => setEditDueDate(event.target.value)}
                        className="w-full rounded-lg border border-white/10 bg-[#0b0d14] px-3 py-2 outline-none"
                      />

                    </div>
                  ) : (
                    <>
                      <p className={`font-medium ${task.completed ? 'text-gray-500 line-through' : ''
                        }`}>
                        {task.title}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        {task.category}
                      </p>

                      {task.description && (
                        <p className="mt-2 text-sm text-gray-400">
                          {task.description}
                        </p>
                      )}

                      {task.dueDate && (
                        <p className={`mt-2 text-xs ${!task.completed && task.dueDate < today
                          ? 'font-semibold text-red-400'
                          : 'text-violet-400'
                          }`}>
                          {!task.completed && task.dueDate < today
                            ? 'Overdue: '
                            : 'Due: '
                          }
                          {task.dueDate}
                        </p>
                      )}
                    </>
                  )}
                </div>

                {/* Priority Badge */}
                {editingId !== task._id && (
                  <span className={`rounded-lg px-3 py-1 text-xs ${task.priority === 'High'
                    ? 'bg-red-500/10 text-red-400'
                    : task.priority === 'Medium'
                      ? 'bg-amber-500/10 text-amber-400'
                      : 'bg-gray-500/10 text-gray-400'
                    }`}>
                    {task.priority}
                  </span>
                )}

                {/* Edit and Delete */}
                <div className="flex items-center gap-2">

                  {editingId === task._id ? (
                    <>
                      <button
                        onClick={() => saveEdit(task._id)}
                        className="rounded-lg bg-emerald-500/10 px-3 py-2 text-xs text-emerald-400 hover:bg-emerald-500/20"
                      >
                        Save
                      </button>

                      <button
                        onClick={() => setEditingId(null)}
                        className="rounded-lg bg-gray-500/10 px-3 py-2 text-xs text-gray-400 hover:bg-gray-500/20"
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => startEditing(task)}
                      className="rounded-lg bg-violet-500/10 px-3 py-2 text-xs text-violet-400 hover:bg-violet-500/20"
                    >
                      Edit
                    </button>
                  )}

                  <button
                    onClick={() => deleteTask(task._id)}
                    className="rounded-lg bg-red-500/10 px-3 py-2 text-xs text-red-400 hover:bg-red-500/20"
                  >
                    Delete
                  </button>

                </div>
              </div>
            ))}

            {!loading && !error && filteredTasks.length === 0 && (
              <p className="py-10 text-center text-gray-500">
                No tasks here. Enjoy your free time!
              </p>
            )}

          </div>
        </section>

        <footer className="mt-8 text-center text-sm text-gray-600">
          TaskFlow · Organize your day, one task at a time.
        </footer>

      </main>
    </div>
  )
}

export default App
