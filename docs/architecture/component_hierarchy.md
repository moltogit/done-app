# Component Hierarchy (React)

Based on the analysis of `index.html` and `script.js`, here is the recommended React component structure.
The `App` component manages the global state (current view, theme, etc.).

## 1. Layout & Navigation
- **`App`**: Main Provider context (Theme, User, Data).
  - **`Layout`**: CSS Grid container (`app-container`).
    - **`AppNav`**: The slim left-most icon bar (Activities/Modules).
      - `AppNavItem` (Props: `icon`, `isActive`, `onClick`)
    - **`Sidebar`**: The collapsible secondary navigation.
      - `SidebarHeader` (Logo + Add Task Icon)
      - `SearchInput`
      - `NavSection` (Container for grouped items)
        - `NavItem` (Props: `icon`, `label`, `count`, `variant`) (Inbox, Today, etc.)
        - `ListNavGroup` (User lists)
        - `TagNavGroup` (User tags)
      - `UserProfile` (Avatar, Name)
    - **`MainContent`**: The central working area.
      - `Header`
        - `ViewTitle`
        - `ViewSwitcher` (List, Kanban, Calendar buttons)
        - `ActionButtons` (Filter, Sort)

## 2. Views (Modules)
The main content area switches between these based on routing.

### A. Task Views
- **`TaskListView`** (Default)
  - `TaskSection` (Grouped by Today, Tomorrow, etc.)
    - `SectionHeader`
    - `TaskItem` (The row component)
      - `Checkbox` (Animated)
      - `TaskContent` (Title, metadata)
      - `TaskActions` (Hover buttons)
  - `InlineTaskInput` (Quick add at bottom)

- **`KanbanView`**
  - `KanbanBoard`
    - `KanbanColumn` (Status: Todo, In Progress, Done)
      - `KanbanCard` (Draggable)
        - `CardTags`
        - `CardMeta` (Subtasks count, Time)

- **`CalendarView`**
  - `CalendarHeader` (Month navigation)
  - `CalendarGrid`
    - `CalendarDay` (Clickable)
      - `DayEvents` (Small dots/bars)

- **`EisenhowerView`**
  - `MatrixGrid`
    - `Quadrants` (Q1, Q2, Q3, Q4)
      - `DroppableZone`

### B. Other Modules
- **`HabitsView`**
  - `HabitGrid`
    - `HabitCard`
      - `HabitIcon`
      - `ProgressBar`
      - `StreakCalendar` (Mini weekly view)

- **`PomodoroView`**
  - `TimerDisplay` (Circular SVG progress)
  - `TimerControls` (Start, Reset, Mode)
  - `TimerStats` (Cards: Focus Time, Streak)

## 3. Overlay & Interactive Components
- **`TaskDetailPanel`** (Slide-over)
  - `TaskHeader` (Title edit, priority)
  - `DescriptionEditor`
  - `SubtaskList`
  - `ActivityLog`

- **`QuickAddModal`** (Global hotkey `Cmd+K`)
  - `SmartInput` (Parses text for dates/tags)

## 4. Shared UI Kit (Design System)
- `Button` (Primary, Secondary, Icon)
- `Badge` (Count, Tags)
- `Icon` (SVG wrapper)
- `Toggle` (Switch)
- `ProgressBar`
