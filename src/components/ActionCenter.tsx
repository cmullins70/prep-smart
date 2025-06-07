import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ArrowRight, ShoppingCart, Book, Calendar } from "lucide-react";

interface ActionItem {
  id: string;
  title: string;
  description: string;
  category: "inventory" | "skills" | "planning";
  priority: "high" | "medium" | "low";
  impact: number; // 0-100 impact on preparedness score
}

interface ActionCenterProps {
  actions?: ActionItem[];
  onActionSelect?: (actionId: string) => void;
}

const ActionCenter = ({
  actions = defaultActions,
  onActionSelect = () => {},
}: ActionCenterProps) => {
  const getIcon = (category: string) => {
    switch (category) {
      case "inventory":
        return <ShoppingCart className="h-4 w-4" />;
      case "skills":
        return <Book className="h-4 w-4" />;
      case "planning":
        return <Calendar className="h-4 w-4" />;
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

  return (
    <Card className="w-full bg-white">
      <CardContent className="p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">Recommended Actions</h2>
          <Button variant="outline" size="sm">
            View All
          </Button>
        </div>

        <div className="space-y-4">
          {actions.slice(0, 3).map((action) => (
            <div
              key={action.id}
              className="flex items-center justify-between p-3 border rounded-lg hover:bg-slate-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div
                  className={`p-2 rounded-full bg-${action.category === "inventory" ? "blue" : action.category === "skills" ? "green" : "amber"}-100`}
                >
                  {getIcon(action.category)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-medium">{action.title}</h3>
                    <Badge variant={getPriorityColor(action.priority) as any}>
                      {action.priority}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {action.description}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-24">
                  <div className="flex justify-between text-xs mb-1">
                    <span>Impact</span>
                    <span>{action.impact}%</span>
                  </div>
                  <Progress value={action.impact} className="h-2" />
                </div>
                <Button size="sm" onClick={() => onActionSelect(action.id)}>
                  Start
                </Button>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 text-center">
          <Button variant="link" className="text-sm">
            Show more recommendations
            <ArrowRight className="ml-1 h-3 w-3" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

// Default actions for demonstration
const defaultActions: ActionItem[] = [
  {
    id: "1",
    title: "Add water storage containers",
    description: "Store at least 1 gallon per person per day for 3 days",
    category: "inventory",
    priority: "high",
    impact: 85,
  },
  {
    id: "2",
    title: "Learn basic first aid",
    description: "Complete online course for emergency medical response",
    category: "skills",
    priority: "medium",
    impact: 70,
  },
  {
    id: "3",
    title: "Create evacuation plan",
    description: "Map out routes and meeting points for your family",
    category: "planning",
    priority: "high",
    impact: 90,
  },
  {
    id: "4",
    title: "Stock non-perishable food",
    description: "Add 2 weeks worth of canned and dry goods",
    category: "inventory",
    priority: "high",
    impact: 80,
  },
  {
    id: "5",
    title: "Learn fire starting techniques",
    description: "Practice multiple methods of starting fires without matches",
    category: "skills",
    priority: "low",
    impact: 45,
  },
];

export default ActionCenter;
