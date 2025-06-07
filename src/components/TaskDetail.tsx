import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import {
  ShoppingCart,
  Book,
  Calendar as CalendarIcon,
  Clock,
  CheckCircle2,
  AlertTriangle,
  CalendarDays,
} from "lucide-react";

interface Task {
  id: string;
  title: string;
  description: string;
  category: "inventory" | "skills" | "planning" | "maintenance";
  priority: "high" | "medium" | "low";
  impact: number;
  completed: boolean;
  dueDate?: Date;
  notes?: string;
  resources?: string[];
  subtasks?: { id: string; title: string; completed: boolean }[];
}

interface TaskDetailProps {
  task: Task | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onComplete: (taskId: string) => void;
  onUpdate: (task: Task) => void;
}

const TaskDetail = ({
  task,
  open,
  onOpenChange,
  onComplete,
  onUpdate,
}: TaskDetailProps) => {
  const [notes, setNotes] = useState<string>("");
  const [dueDate, setDueDate] = useState<Date | undefined>(undefined);
  const [subtaskTitle, setSubtaskTitle] = useState<string>("");

  // Reset state when task changes
  React.useEffect(() => {
    if (task) {
      setNotes(task.notes || "");
      setDueDate(task.dueDate);
    }
  }, [task]);

  if (!task) return null;

  const getIcon = (category: string) => {
    switch (category) {
      case "inventory":
        return <ShoppingCart className="h-5 w-5" />;
      case "skills":
        return <Book className="h-5 w-5" />;
      case "planning":
        return <CalendarIcon className="h-5 w-5" />;
      case "maintenance":
        return <Clock className="h-5 w-5" />;
      default:
        return null;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "inventory":
        return "bg-blue-100 text-blue-800";
      case "skills":
        return "bg-green-100 text-green-800";
      case "planning":
        return "bg-amber-100 text-amber-800";
      case "maintenance":
        return "bg-purple-100 text-purple-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "bg-red-100 text-red-800";
      case "medium":
        return "bg-yellow-100 text-yellow-800";
      case "low":
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const handleSaveNotes = () => {
    onUpdate({ ...task, notes });
  };

  const handleSetDueDate = (date: Date | undefined) => {
    setDueDate(date);
    onUpdate({ ...task, dueDate: date });
  };

  const handleAddSubtask = () => {
    if (!subtaskTitle.trim()) return;

    const newSubtasks = [
      ...(task.subtasks || []),
      {
        id: `subtask-${Date.now()}`,
        title: subtaskTitle,
        completed: false,
      },
    ];

    onUpdate({ ...task, subtasks: newSubtasks });
    setSubtaskTitle("");
  };

  const toggleSubtask = (subtaskId: string) => {
    if (!task.subtasks) return;

    const updatedSubtasks = task.subtasks.map((subtask) =>
      subtask.id === subtaskId
        ? { ...subtask, completed: !subtask.completed }
        : subtask,
    );

    onUpdate({ ...task, subtasks: updatedSubtasks });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <div className="flex items-center gap-2 mb-1">
            <Badge className={getCategoryColor(task.category)}>
              <div className="flex items-center gap-1">
                {getIcon(task.category)}
                <span className="capitalize">{task.category}</span>
              </div>
            </Badge>
            <Badge className={getPriorityColor(task.priority)}>
              {task.priority} priority
            </Badge>
          </div>
          <DialogTitle className="text-xl">{task.title}</DialogTitle>
          <DialogDescription>{task.description}</DialogDescription>
        </DialogHeader>

        <div className="grid gap-6 py-4">
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-medium">Impact on Preparedness</h3>
              <span className="text-sm font-medium">{task.impact}%</span>
            </div>
            <Progress value={task.impact} className="h-2" />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <Label htmlFor="due-date">Due Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant={"outline"}
                    size="sm"
                    className={cn(
                      "justify-start text-left font-normal",
                      !dueDate && "text-muted-foreground",
                    )}
                  >
                    <CalendarDays className="mr-2 h-4 w-4" />
                    {dueDate ? format(dueDate, "PPP") : "Set due date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={dueDate}
                    onSelect={handleSetDueDate}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add your notes about this task..."
              className="min-h-[100px]"
            />
            <Button
              variant="outline"
              size="sm"
              className="mt-2"
              onClick={handleSaveNotes}
            >
              Save Notes
            </Button>
          </div>

          <div className="space-y-2">
            <Label>Subtasks</Label>
            <div className="flex gap-2">
              <Input
                value={subtaskTitle}
                onChange={(e) => setSubtaskTitle(e.target.value)}
                placeholder="Add a subtask"
                className="flex-1"
              />
              <Button onClick={handleAddSubtask}>Add</Button>
            </div>

            <div className="space-y-2 mt-2">
              {task.subtasks?.length ? (
                task.subtasks.map((subtask) => (
                  <div
                    key={subtask.id}
                    className="flex items-center justify-between p-2 border rounded-md"
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={subtask.completed}
                        onChange={() => toggleSubtask(subtask.id)}
                        className="h-4 w-4 rounded border-gray-300"
                      />
                      <span
                        className={`${subtask.completed ? "line-through text-muted-foreground" : ""}`}
                      >
                        {subtask.title}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">
                  No subtasks added yet
                </p>
              )}
            </div>
          </div>

          {task.resources && task.resources.length > 0 && (
            <div className="space-y-2">
              <Label>Resources</Label>
              <ul className="list-disc pl-5 space-y-1">
                {task.resources.map((resource, index) => (
                  <li key={index} className="text-sm">
                    {resource}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <DialogFooter>
          {task.completed ? (
            <Button variant="outline" className="text-green-600" disabled>
              <CheckCircle2 className="mr-2 h-4 w-4" />
              Completed
            </Button>
          ) : (
            <Button onClick={() => onComplete(task.id)}>
              Mark as Complete
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default TaskDetail;
