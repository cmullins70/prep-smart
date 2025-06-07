import React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle,
  CloudLightning,
  Droplets,
  Flame,
  Thermometer,
  Wind,
} from "lucide-react";

interface DisasterScenario {
  id: string;
  name: string;
  description: string;
  riskLevel: "low" | "medium" | "high" | "extreme";
  preparednessPercentage: number;
  priority: number;
  icon: React.ReactNode;
}

interface DisasterScenariosProps {
  scenarios?: DisasterScenario[];
  onViewScenario?: (scenarioId: string) => void;
}

const DisasterScenarios = ({
  scenarios = defaultScenarios,
  onViewScenario = () => {},
}: DisasterScenariosProps) => {
  const getRiskLevelColor = (riskLevel: string) => {
    switch (riskLevel) {
      case "low":
        return "bg-green-100 text-green-800";
      case "medium":
        return "bg-yellow-100 text-yellow-800";
      case "high":
        return "bg-orange-100 text-orange-800";
      case "extreme":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getProgressColor = (percentage: number) => {
    if (percentage < 25) return "bg-red-600";
    if (percentage < 50) return "bg-orange-500";
    if (percentage < 75) return "bg-yellow-500";
    return "bg-green-500";
  };

  return (
    <div className="w-full bg-white p-6 rounded-lg shadow-sm">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Disaster Scenarios</h2>
        <p className="text-gray-600">
          Prioritized based on your location and risk assessment
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {scenarios.map((scenario) => (
          <Card
            key={scenario.id}
            className="overflow-hidden border-l-4"
            style={{
              borderLeftColor: getProgressColor(
                scenario.preparednessPercentage,
              ),
            }}
          >
            <CardHeader className="pb-2">
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-full bg-gray-100">
                    {scenario.icon}
                  </div>
                  <CardTitle className="text-lg">{scenario.name}</CardTitle>
                </div>
                <Badge className={getRiskLevelColor(scenario.riskLevel)}>
                  {scenario.riskLevel.charAt(0).toUpperCase() +
                    scenario.riskLevel.slice(1)}{" "}
                  Risk
                </Badge>
              </div>
              <CardDescription className="mt-2">
                {scenario.description}
              </CardDescription>
            </CardHeader>

            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Preparedness</span>
                  <span className="font-medium">
                    {scenario.preparednessPercentage}%
                  </span>
                </div>
                <Progress
                  value={scenario.preparednessPercentage}
                  className="h-2"
                  indicatorClassName={getProgressColor(
                    scenario.preparednessPercentage,
                  )}
                />
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-xs text-gray-500">Priority</span>
                  <div className="flex">
                    {[...Array(5)].map((_, i) => (
                      <div
                        key={i}
                        className={`w-2 h-2 rounded-full mx-0.5 ${i < scenario.priority ? "bg-blue-600" : "bg-gray-200"}`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>

            <CardFooter>
              <Button
                variant="outline"
                className="w-full"
                onClick={() => onViewScenario(scenario.id)}
              >
                View Plan
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
};

// Default scenarios for demonstration
const defaultScenarios: DisasterScenario[] = [
  {
    id: "1",
    name: "Wildfire",
    description:
      "Prepare for evacuation and air quality issues during wildfire season",
    riskLevel: "high",
    preparednessPercentage: 65,
    priority: 4,
    icon: <Flame className="h-5 w-5 text-red-500" />,
  },
  {
    id: "2",
    name: "Earthquake",
    description: "Prepare for structural damage and utility outages",
    riskLevel: "medium",
    preparednessPercentage: 42,
    priority: 3,
    icon: <AlertTriangle className="h-5 w-5 text-yellow-500" />,
  },
  {
    id: "3",
    name: "Flood",
    description: "Prepare for water damage and potential evacuation",
    riskLevel: "low",
    preparednessPercentage: 78,
    priority: 2,
    icon: <Droplets className="h-5 w-5 text-blue-500" />,
  },
  {
    id: "4",
    name: "Hurricane",
    description: "Prepare for high winds, flooding, and extended power outages",
    riskLevel: "extreme",
    preparednessPercentage: 25,
    priority: 5,
    icon: <Wind className="h-5 w-5 text-gray-500" />,
  },
  {
    id: "5",
    name: "Winter Storm",
    description:
      "Prepare for extreme cold, power outages, and limited mobility",
    riskLevel: "medium",
    preparednessPercentage: 55,
    priority: 3,
    icon: <Thermometer className="h-5 w-5 text-blue-300" />,
  },
  {
    id: "6",
    name: "Thunderstorm",
    description: "Prepare for lightning, power outages, and potential flooding",
    riskLevel: "low",
    preparednessPercentage: 90,
    priority: 1,
    icon: <CloudLightning className="h-5 w-5 text-purple-500" />,
  },
];

export default DisasterScenarios;
