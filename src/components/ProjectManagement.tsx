import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ArrowRight,
  ShoppingCart,
  Book,
  Calendar,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Trophy,
  ChevronDown,
  ChevronUp,
  BarChart,
} from "lucide-react";

interface Milestone {
  id: string;
  title: string;
  description: string;
  timeframe: "immediate" | "short" | "medium" | "long" | "extended";
  progress: number;
  tasks: Task[];
  dueDate?: Date;
}

interface Task {
  id: string;
  title: string;
  description: string;
  category: "inventory" | "skills" | "planning" | "maintenance";
  priority: "high" | "medium" | "low";
  impact: number; // 0-100 impact on preparedness score
  completed: boolean;
  dueDate?: Date;
}

interface ProjectManagementProps {
  milestones?: Milestone[];
  onTaskComplete?: (taskId: string) => void;
  onTaskSelect?: (taskId: string) => void;
}

const ProjectManagement = ({
  milestones = defaultMilestones,
  onTaskComplete = () => {},
  onTaskSelect = () => {},
}: ProjectManagementProps) => {
  const [activeTimeframe, setActiveTimeframe] = useState<string>("immediate");
  const [expandedMilestones, setExpandedMilestones] = useState<string[]>([]);

  const toggleMilestone = (id: string) => {
    setExpandedMilestones((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleTaskComplete = (taskId: string) => {
    onTaskComplete(taskId);
  };

  const getIcon = (category: string) => {
    switch (category) {
      case "inventory":
        return <ShoppingCart className="h-4 w-4" />;
      case "skills":
        return <Book className="h-4 w-4" />;
      case "planning":
        return <Calendar className="h-4 w-4" />;
      case "maintenance":
        return <Clock className="h-4 w-4" />;
      default:
        return <ArrowRight className="h-4 w-4" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "destructive";
      case "medium":
        return "secondary";
      case "low":
        return "outline";
      default:
        return "default";
    }
  };

  const getTimeframeLabel = (timeframe: string) => {
    switch (timeframe) {
      case "immediate":
        return "72 Hours";
      case "short":
        return "2 Weeks";
      case "medium":
        return "1 Month";
      case "long":
        return "3 Months";
      case "extended":
        return "1 Year";
      default:
        return timeframe;
    }
  };

  const getTimeframeColor = (timeframe: string) => {
    switch (timeframe) {
      case "immediate":
        return "bg-red-100 text-red-800";
      case "short":
        return "bg-orange-100 text-orange-800";
      case "medium":
        return "bg-yellow-100 text-yellow-800";
      case "long":
        return "bg-green-100 text-green-800";
      case "extended":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const calculateMilestoneProgress = (milestone: Milestone) => {
    if (milestone.tasks.length === 0) return 0;
    const completedTasks = milestone.tasks.filter(
      (task) => task.completed,
    ).length;
    return Math.round((completedTasks / milestone.tasks.length) * 100);
  };

  const filteredMilestones = milestones.filter(
    (milestone) =>
      activeTimeframe === "all" || milestone.timeframe === activeTimeframe,
  );

  return (
    <Card className="w-full bg-white">
      <CardHeader className="pb-2">
        <div className="flex justify-between items-center">
          <CardTitle className="text-xl font-bold">
            Preparedness Project Plan
          </CardTitle>
          <div className="flex items-center gap-2">
            <BarChart className="h-5 w-5 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">
              AI Project Manager
            </span>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-6 pt-2">
        <Tabs
          defaultValue="immediate"
          value={activeTimeframe}
          onValueChange={setActiveTimeframe}
          className="w-full"
        >
          <TabsList className="grid grid-cols-6 mb-6">
            <TabsTrigger value="immediate">72 Hours</TabsTrigger>
            <TabsTrigger value="short">2 Weeks</TabsTrigger>
            <TabsTrigger value="medium">1 Month</TabsTrigger>
            <TabsTrigger value="long">3 Months</TabsTrigger>
            <TabsTrigger value="extended">1 Year</TabsTrigger>
            <TabsTrigger value="all">All</TabsTrigger>
          </TabsList>

          {["immediate", "short", "medium", "long", "extended", "all"].map(
            (timeframe) => (
              <TabsContent
                key={timeframe}
                value={timeframe}
                className="space-y-4"
              >
                {filteredMilestones.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground">
                      No milestones for this timeframe yet.
                    </p>
                  </div>
                ) : (
                  filteredMilestones.map((milestone) => (
                    <div
                      key={milestone.id}
                      className="border rounded-lg overflow-hidden mb-4"
                    >
                      <div
                        className="flex items-center justify-between p-4 cursor-pointer hover:bg-slate-50"
                        onClick={() => toggleMilestone(milestone.id)}
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <h3 className="font-medium">{milestone.title}</h3>
                            <Badge
                              className={getTimeframeColor(milestone.timeframe)}
                            >
                              {getTimeframeLabel(milestone.timeframe)}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">
                            {milestone.description}
                          </p>
                        </div>

                        <div className="flex items-center gap-4">
                          <div className="w-32">
                            <div className="flex justify-between text-xs mb-1">
                              <span>Progress</span>
                              <span>
                                {calculateMilestoneProgress(milestone)}%
                              </span>
                            </div>
                            <Progress
                              value={calculateMilestoneProgress(milestone)}
                              className="h-2"
                            />
                          </div>
                          {expandedMilestones.includes(milestone.id) ? (
                            <ChevronUp className="h-5 w-5 text-muted-foreground" />
                          ) : (
                            <ChevronDown className="h-5 w-5 text-muted-foreground" />
                          )}
                        </div>
                      </div>

                      {expandedMilestones.includes(milestone.id) && (
                        <div className="p-4 pt-0 border-t">
                          <div className="space-y-3">
                            {milestone.tasks.map((task) => (
                              <div
                                key={task.id}
                                className={`flex items-center justify-between p-3 border rounded-lg ${task.completed ? "bg-slate-50" : "hover:bg-slate-50"} transition-colors`}
                              >
                                <div className="flex items-center gap-3">
                                  <div
                                    className={`p-2 rounded-full ${task.category === "inventory" ? "bg-blue-100" : task.category === "skills" ? "bg-green-100" : task.category === "planning" ? "bg-amber-100" : "bg-purple-100"}`}
                                  >
                                    {getIcon(task.category)}
                                  </div>
                                  <div>
                                    <div className="flex items-center gap-2">
                                      <h3
                                        className={`font-medium ${task.completed ? "line-through text-muted-foreground" : ""}`}
                                      >
                                        {task.title}
                                      </h3>
                                      <Badge
                                        variant={
                                          getPriorityColor(task.priority) as any
                                        }
                                      >
                                        {task.priority}
                                      </Badge>
                                    </div>
                                    <p
                                      className={`text-sm ${task.completed ? "text-muted-foreground line-through" : "text-muted-foreground"}`}
                                    >
                                      {task.description}
                                    </p>
                                  </div>
                                </div>

                                <div className="flex items-center gap-2">
                                  <div className="w-24">
                                    <div className="flex justify-between text-xs mb-1">
                                      <span>Impact</span>
                                      <span>{task.impact}%</span>
                                    </div>
                                    <Progress
                                      value={task.impact}
                                      className="h-2"
                                    />
                                  </div>
                                  {task.completed ? (
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      className="text-green-600"
                                      disabled
                                    >
                                      <CheckCircle2 className="h-4 w-4 mr-1" />
                                      Done
                                    </Button>
                                  ) : (
                                    <div className="flex gap-2">
                                      <Button
                                        size="sm"
                                        onClick={() =>
                                          handleTaskComplete(task.id)
                                        }
                                      >
                                        Complete
                                      </Button>
                                      <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() => onTaskSelect(task.id)}
                                      >
                                        Details
                                      </Button>
                                    </div>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))
                )}

                <div className="flex justify-between items-center mt-6">
                  <div className="flex items-center gap-2">
                    <Trophy className="h-5 w-5 text-amber-500" />
                    <span className="text-sm font-medium">
                      Complete all tasks to unlock the next timeframe
                    </span>
                  </div>
                  <Button variant="outline" size="sm">
                    View All Tasks
                  </Button>
                </div>
              </TabsContent>
            ),
          )}
        </Tabs>
      </CardContent>
    </Card>
  );
};

// Default milestones and tasks for demonstration
const defaultMilestones: Milestone[] = [
  {
    id: "immediate-1",
    title: "72-Hour Emergency Readiness",
    description:
      "Essential preparations for the first 72 hours of any emergency",
    timeframe: "immediate",
    progress: 25,
    tasks: [
      {
        id: "task-1",
        title: "Create emergency contact list",
        description: "Include family, neighbors, and local emergency services",
        category: "planning",
        priority: "high",
        impact: 90,
        completed: false,
      },
      {
        id: "task-2",
        title: "Assemble 72-hour kit",
        description:
          "Water, non-perishable food, medications, first aid supplies",
        category: "inventory",
        priority: "high",
        impact: 95,
        completed: false,
      },
      {
        id: "task-3",
        title: "Create home evacuation plan",
        description: "Map exit routes and meeting points for your family",
        category: "planning",
        priority: "high",
        impact: 85,
        completed: false,
      },
      {
        id: "task-4",
        title: "Learn basic first aid",
        description: "CPR, wound treatment, and emergency response basics",
        category: "skills",
        priority: "medium",
        impact: 80,
        completed: false,
      },
    ],
  },
  {
    id: "short-1",
    title: "Two-Week Sustainability",
    description: "Extend your preparedness to handle two weeks of disruption",
    timeframe: "short",
    progress: 10,
    tasks: [
      {
        id: "task-5",
        title: "Expand water storage",
        description: "Store 1 gallon per person per day for 14 days",
        category: "inventory",
        priority: "high",
        impact: 90,
        completed: false,
      },
      {
        id: "task-6",
        title: "Build two-week food supply",
        description: "Non-perishable items with balanced nutrition",
        category: "inventory",
        priority: "high",
        impact: 85,
        completed: false,
      },
      {
        id: "task-7",
        title: "Acquire backup power solutions",
        description: "Solar chargers, power banks, and/or generator",
        category: "inventory",
        priority: "medium",
        impact: 75,
        completed: false,
      },
      {
        id: "task-8",
        title: "Learn water purification methods",
        description: "Multiple techniques for making water safe to drink",
        category: "skills",
        priority: "medium",
        impact: 80,
        completed: false,
      },
    ],
  },
  {
    id: "medium-1",
    title: "One-Month Resilience",
    description: "Develop capabilities to handle extended disruptions",
    timeframe: "medium",
    progress: 0,
    tasks: [
      {
        id: "task-9",
        title: "Establish communication backup systems",
        description:
          "Ham radio, emergency radios, and alternative communication",
        category: "inventory",
        priority: "medium",
        impact: 70,
        completed: false,
      },
      {
        id: "task-10",
        title: "Create comprehensive medical kit",
        description: "Beyond basic first aid with prescription medications",
        category: "inventory",
        priority: "high",
        impact: 85,
        completed: false,
      },
      {
        id: "task-11",
        title: "Develop neighborhood emergency plan",
        description: "Coordinate with neighbors for community resilience",
        category: "planning",
        priority: "medium",
        impact: 65,
        completed: false,
      },
    ],
  },
  {
    id: "long-1",
    title: "Three-Month Self-Sufficiency",
    description: "Build systems for longer-term independence",
    timeframe: "long",
    progress: 0,
    tasks: [
      {
        id: "task-12",
        title: "Establish food production system",
        description: "Garden, sprouting setup, or other food production",
        category: "skills",
        priority: "medium",
        impact: 75,
        completed: false,
      },
      {
        id: "task-13",
        title: "Create water collection system",
        description: "Rainwater harvesting or other collection methods",
        category: "inventory",
        priority: "medium",
        impact: 70,
        completed: false,
      },
      {
        id: "task-14",
        title: "Learn preservation techniques",
        description:
          "Canning, dehydrating, and other food preservation methods",
        category: "skills",
        priority: "low",
        impact: 60,
        completed: false,
      },
    ],
  },
  {
    id: "extended-1",
    title: "One-Year Independence",
    description: "Long-term sustainability and self-reliance",
    timeframe: "extended",
    progress: 0,
    tasks: [
      {
        id: "task-15",
        title: "Develop alternative energy system",
        description: "Solar, wind, or other renewable energy sources",
        category: "inventory",
        priority: "medium",
        impact: 80,
        completed: false,
      },
      {
        id: "task-16",
        title: "Create seed bank",
        description: "Heirloom seeds for continued food production",
        category: "inventory",
        priority: "low",
        impact: 65,
        completed: false,
      },
      {
        id: "task-17",
        title: "Learn advanced medical skills",
        description: "Beyond first aid to handle common medical issues",
        category: "skills",
        priority: "medium",
        impact: 75,
        completed: false,
      },
      {
        id: "task-18",
        title: "Establish community support network",
        description:
          "Build relationships with those having complementary skills",
        category: "planning",
        priority: "medium",
        impact: 70,
        completed: false,
      },
    ],
  },
];

export default ProjectManagement;
