import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { Home, Package, BookOpen, MapPin, Calendar, Users } from "lucide-react";
import PreparednessOverview from "./PreparednessOverview";
import DisasterScenarios from "./DisasterScenarios";
import SetupWizard from "./SetupWizard";
import ProjectManagement from "./ProjectManagement";
import TaskDetail from "./TaskDetail";
import FamilyCreation from "./FamilyCreation";

const HomePage = () => {
  const [isNewUser, setIsNewUser] = useState(true);
  const [setupComplete, setSetupComplete] = useState(false);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [initialFamilyMembers, setInitialFamilyMembers] = useState([]);
  const [selectedTask, setSelectedTask] = useState(null);
  const [isTaskDetailOpen, setIsTaskDetailOpen] = useState(false);

  // Mock user data
  const userData = {
    preparednessScore: 65,
    survivalDays: 14,
    disasterScenarios: [
      {
        id: 1,
        name: "Earthquake",
        risk: "High",
        preparedness: 70,
        priority: 1,
      },
      {
        id: 2,
        name: "Wildfire",
        risk: "Medium",
        preparedness: 45,
        priority: 2,
      },
      { id: 3, name: "Flood", risk: "Low", preparedness: 30, priority: 3 },
      {
        id: 4,
        name: "Economic Crisis",
        risk: "High",
        preparedness: 60,
        priority: 1,
      },
    ],
    recommendedActions: [
      {
        id: 1,
        title: "Add water filtration system",
        category: "inventory",
        priority: "High",
      },
      {
        id: 2,
        title: "Complete first aid training",
        category: "skills",
        priority: "Medium",
      },
      {
        id: 3,
        title: "Create evacuation plan",
        category: "planning",
        priority: "High",
      },
    ],
  };

  const handleSetupComplete = (data) => {
    setIsNewUser(false);
    setSetupComplete(true);
    setActiveTab("dashboard");

    // Create family members from setup wizard data
    if (data && data.familyData) {
      const { adults, children, pets, specialNeeds } = data.familyData;
      const members = [];

      // Create adult members
      for (let i = 0; i < parseInt(adults); i++) {
        members.push({
          id: `adult-${Date.now()}-${i}`,
          name: `Adult ${i + 1}`,
          gender: "prefer-not-to-say",
          birthDate: undefined,
          email: "",
          medications: [],
          disabilities: "",
          specialNeeds: specialNeeds
            ? "Requires special medical attention"
            : "",
        });
      }

      // Create child members
      for (let i = 0; i < parseInt(children); i++) {
        members.push({
          id: `child-${Date.now()}-${i}`,
          name: `Child ${i + 1}`,
          gender: "prefer-not-to-say",
          birthDate: undefined,
          email: "",
          medications: [],
          disabilities: "",
          specialNeeds: "",
        });
      }

      // Create pet entries if needed
      for (let i = 0; i < parseInt(pets); i++) {
        members.push({
          id: `pet-${Date.now()}-${i}`,
          name: `Pet ${i + 1}`,
          gender: "other",
          birthDate: undefined,
          email: "",
          medications: [],
          disabilities: "",
          specialNeeds: "Pet - requires special care",
        });
      }

      setInitialFamilyMembers(members);
    }
  };

  if (isNewUser && !setupComplete) {
    return <SetupWizard onComplete={handleSetupComplete} />;
  }

  const handleTaskSelect = (taskId) => {
    // In a real app, you would fetch the task details from your state or API
    // For now, we'll just use a mock task
    const mockTask = {
      id: taskId,
      title: "Sample Task",
      description: "This is a sample task description.",
      category: "inventory",
      priority: "high",
      impact: 85,
      completed: false,
      notes: "These are some notes about the task.",
      subtasks: [
        { id: "sub-1", title: "Subtask 1", completed: false },
        { id: "sub-2", title: "Subtask 2", completed: true },
      ],
      resources: [
        "https://example.com/resource1",
        "Book: Emergency Preparedness Guide",
      ],
    };

    setSelectedTask(mockTask);
    setIsTaskDetailOpen(true);
  };

  const handleTaskComplete = (taskId) => {
    // In a real app, you would update your state or API
    console.log(`Task ${taskId} marked as complete`);

    if (selectedTask && selectedTask.id === taskId) {
      setSelectedTask({ ...selectedTask, completed: true });
    }
  };

  const handleTaskUpdate = (updatedTask) => {
    // In a real app, you would update your state or API
    console.log("Task updated:", updatedTask);
    setSelectedTask(updatedTask);
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <header className="mb-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold">Prepper Planning</h1>
            <p className="text-muted-foreground">
              Build resilience for any scenario
            </p>
          </div>
          <Button variant="outline">Settings</Button>
        </div>
      </header>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid grid-cols-6 w-full max-w-3xl mx-auto mb-8">
          <TabsTrigger
            value="dashboard"
            className="flex flex-col items-center gap-1 py-3"
          >
            <Home size={18} />
            <span>Dashboard</span>
          </TabsTrigger>
          <TabsTrigger
            value="inventory"
            className="flex flex-col items-center gap-1 py-3"
          >
            <Package size={18} />
            <span>Inventory</span>
          </TabsTrigger>
          <TabsTrigger
            value="skills"
            className="flex flex-col items-center gap-1 py-3"
          >
            <BookOpen size={18} />
            <span>Skills</span>
          </TabsTrigger>
          <TabsTrigger
            value="location"
            className="flex flex-col items-center gap-1 py-3"
          >
            <MapPin size={18} />
            <span>Location</span>
          </TabsTrigger>
          <TabsTrigger
            value="family"
            className="flex flex-col items-center gap-1 py-3"
          >
            <Users size={18} />
            <span>Family</span>
          </TabsTrigger>
          <TabsTrigger
            value="planner"
            className="flex flex-col items-center gap-1 py-3"
          >
            <Calendar size={18} />
            <span>Planner</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard" className="space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <PreparednessOverview
              score={userData.preparednessScore}
              survivalDays={userData.survivalDays}
              scenarios={userData.disasterScenarios}
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <DisasterScenarios scenarios={userData.disasterScenarios} />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <ProjectManagement />
          </motion.div>
        </TabsContent>

        <TabsContent value="inventory">
          <Card>
            <CardContent className="p-6">
              <h2 className="text-2xl font-semibold mb-4">
                Inventory Management
              </h2>
              <p className="text-muted-foreground mb-4">
                Track and manage your emergency supplies, food storage, and
                equipment.
              </p>
              <div className="flex justify-center items-center h-40 border-2 border-dashed rounded-md border-muted">
                <p className="text-muted-foreground">
                  Inventory management interface will be displayed here
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="skills">
          <Card>
            <CardContent className="p-6">
              <h2 className="text-2xl font-semibold mb-4">Skills Tracker</h2>
              <p className="text-muted-foreground mb-4">
                Track your progress in essential survival and preparedness
                skills.
              </p>
              <div className="flex justify-center items-center h-40 border-2 border-dashed rounded-md border-muted">
                <p className="text-muted-foreground">
                  Skills tracker interface will be displayed here
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="location">
          <Card>
            <CardContent className="p-6">
              <h2 className="text-2xl font-semibold mb-4">Location Analysis</h2>
              <p className="text-muted-foreground mb-4">
                View region-specific threats and customize your preparedness
                priorities.
              </p>
              <div className="flex justify-center items-center h-40 border-2 border-dashed rounded-md border-muted">
                <p className="text-muted-foreground">
                  Location analysis interface will be displayed here
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="family">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <FamilyCreation initialMembers={initialFamilyMembers} />
          </motion.div>
        </TabsContent>

        <TabsContent value="planner">
          <Card>
            <CardContent className="p-6">
              <h2 className="text-2xl font-semibold mb-4">
                Time Horizon Planner
              </h2>
              <p className="text-muted-foreground mb-4">
                Set short, medium, and long-term preparedness goals.
              </p>
              <div className="flex justify-center items-center h-40 border-2 border-dashed rounded-md border-muted">
                <p className="text-muted-foreground">
                  Time horizon planner interface will be displayed here
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Task Detail Dialog */}
      <TaskDetail
        task={selectedTask}
        open={isTaskDetailOpen}
        onOpenChange={setIsTaskDetailOpen}
        onComplete={handleTaskComplete}
        onUpdate={handleTaskUpdate}
      />
    </div>
  );
};

export default HomePage;
