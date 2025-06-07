import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { format } from "date-fns";
import {
  Calendar as CalendarIcon,
  Plus,
  Trash2,
  Mail,
  Save,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";

interface FamilyMember {
  id: string;
  name: string;
  gender: string;
  birthDate: Date | undefined;
  email: string;
  medications: string[];
  disabilities: string;
  specialNeeds: string;
}

const familyMemberSchema = z.object({
  name: z.string().min(1, { message: "Name is required" }),
  gender: z.string().min(1, { message: "Gender is required" }),
  birthDate: z.date().optional(),
  email: z.string().email().optional().or(z.literal("")),
  medications: z.array(z.string()).default([]),
  disabilities: z.string().optional().or(z.literal("")),
  specialNeeds: z.string().optional().or(z.literal("")),
});

type FamilyMemberFormValues = z.infer<typeof familyMemberSchema>;

interface FamilyCreationProps {
  onSave?: (members: FamilyMember[]) => void;
  initialMembers?: FamilyMember[];
}

const FamilyCreation = ({
  onSave = () => {},
  initialMembers = [],
}: FamilyCreationProps) => {
  const [familyMembers, setFamilyMembers] =
    useState<FamilyMember[]>(initialMembers);
  const [editingMember, setEditingMember] = useState<FamilyMember | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [currentMedication, setCurrentMedication] = useState("");

  const form = useForm<FamilyMemberFormValues>({
    resolver: zodResolver(familyMemberSchema),
    defaultValues: {
      name: "",
      gender: "",
      birthDate: undefined,
      email: "",
      medications: [],
      disabilities: "",
      specialNeeds: "",
    },
  });

  const openAddMemberDialog = () => {
    setEditingMember(null);
    form.reset({
      name: "",
      gender: "",
      birthDate: undefined,
      email: "",
      medications: [],
      disabilities: "",
      specialNeeds: "",
    });
    setIsDialogOpen(true);
  };

  const openEditMemberDialog = (member: FamilyMember) => {
    setEditingMember(member);
    form.reset({
      name: member.name,
      gender: member.gender,
      birthDate: member.birthDate,
      email: member.email || "",
      medications: member.medications || [],
      disabilities: member.disabilities || "",
      specialNeeds: member.specialNeeds || "",
    });
    setIsDialogOpen(true);
  };

  const addMedication = () => {
    if (currentMedication.trim()) {
      const currentMeds = form.getValues("medications") || [];
      form.setValue("medications", [...currentMeds, currentMedication.trim()]);
      setCurrentMedication("");
    }
  };

  const removeMedication = (index: number) => {
    const currentMeds = form.getValues("medications") || [];
    form.setValue(
      "medications",
      currentMeds.filter((_, i) => i !== index),
    );
  };

  const onSubmit = (data: FamilyMemberFormValues) => {
    if (editingMember) {
      // Update existing member
      setFamilyMembers((prevMembers) =>
        prevMembers.map((member) =>
          member.id === editingMember.id ? { ...member, ...data } : member,
        ),
      );
    } else {
      // Add new member
      const newMember: FamilyMember = {
        id: Date.now().toString(),
        ...data,
      };
      setFamilyMembers((prev) => [...prev, newMember]);
    }
    setIsDialogOpen(false);
  };

  const removeMember = (id: string) => {
    setFamilyMembers((prevMembers) =>
      prevMembers.filter((member) => member.id !== id),
    );
  };

  const handleSaveAll = () => {
    onSave(familyMembers);
  };

  const sendInvite = (email: string) => {
    // In a real app, this would send an invitation email
    console.log(`Sending invite to ${email}`);
    alert(`Invitation would be sent to ${email}`);
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-6 bg-background">
      <Card className="w-full shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl font-bold">Family Members</CardTitle>
          <CardDescription>
            Add your family members to customize your preparedness plan for
            everyone's needs
          </CardDescription>
        </CardHeader>

        <CardContent>
          <div className="space-y-4">
            {familyMembers.length === 0 ? (
              <div className="text-center py-8 border-2 border-dashed rounded-lg">
                <p className="text-muted-foreground">
                  No family members added yet
                </p>
                <Button onClick={openAddMemberDialog} className="mt-4">
                  <Plus className="mr-2 h-4 w-4" /> Add Family Member
                </Button>
              </div>
            ) : (
              <>
                <div className="grid gap-4">
                  {familyMembers.map((member) => (
                    <div
                      key={member.id}
                      className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-medium">{member.name}</h3>
                          <Badge variant="outline">{member.gender}</Badge>
                          {member.birthDate && (
                            <span className="text-sm text-muted-foreground">
                              {format(member.birthDate, "PPP")}
                            </span>
                          )}
                        </div>

                        {member.medications &&
                          member.medications.length > 0 && (
                            <div className="mt-2">
                              <span className="text-sm font-medium">
                                Medications:{" "}
                              </span>
                              <div className="flex flex-wrap gap-1 mt-1">
                                {member.medications.map((med, i) => (
                                  <Badge
                                    key={i}
                                    variant="secondary"
                                    className="text-xs"
                                  >
                                    {med}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}

                        {member.disabilities && (
                          <div className="mt-2">
                            <span className="text-sm font-medium">
                              Disabilities:{" "}
                            </span>
                            <span className="text-sm">
                              {member.disabilities}
                            </span>
                          </div>
                        )}

                        {member.specialNeeds && (
                          <div className="mt-2">
                            <span className="text-sm font-medium">
                              Special needs:{" "}
                            </span>
                            <span className="text-sm">
                              {member.specialNeeds}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        {member.email && (
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => sendInvite(member.email)}
                            title="Send invitation"
                          >
                            <Mail className="h-4 w-4" />
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => openEditMemberDialog(member)}
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
                            <path d="m15 5 4 4" />
                          </svg>
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeMember(member.id)}
                          className="text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex justify-between items-center pt-4">
                  <Button onClick={openAddMemberDialog}>
                    <Plus className="mr-2 h-4 w-4" /> Add Family Member
                  </Button>
                  <Button onClick={handleSaveAll} variant="default">
                    <Save className="mr-2 h-4 w-4" /> Save All Changes
                  </Button>
                </div>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>
              {editingMember ? "Edit Family Member" : "Add Family Member"}
            </DialogTitle>
            <DialogDescription>
              Enter the details of your family member to customize their
              preparedness needs.
            </DialogDescription>
          </DialogHeader>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Full name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="gender"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Gender</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select gender" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="male">Male</SelectItem>
                          <SelectItem value="female">Female</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                          <SelectItem value="prefer-not-to-say">
                            Prefer not to say
                          </SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="birthDate"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Date of Birth</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant={"outline"}
                              className={cn(
                                "w-full pl-3 text-left font-normal",
                                !field.value && "text-muted-foreground",
                              )}
                            >
                              {field.value ? (
                                format(field.value, "PPP")
                              ) : (
                                <span>Pick a date</span>
                              )}
                              <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={field.onChange}
                            disabled={(date) =>
                              date > new Date() || date < new Date("1900-01-01")
                            }
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email (for invitation)</FormLabel>
                      <FormControl>
                        <Input
                          type="email"
                          placeholder="email@example.com"
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>
                        Optional - to send preparedness updates
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormItem>
                <FormLabel>Medications</FormLabel>
                <div className="flex gap-2">
                  <Input
                    value={currentMedication}
                    onChange={(e) => setCurrentMedication(e.target.value)}
                    placeholder="Add medication"
                    className="flex-1"
                  />
                  <Button
                    type="button"
                    onClick={addMedication}
                    variant="secondary"
                  >
                    Add
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2 mt-2">
                  {form.watch("medications")?.map((med, index) => (
                    <Badge
                      key={index}
                      variant="secondary"
                      className="px-2 py-1"
                    >
                      {med}
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-4 w-4 ml-1 text-muted-foreground hover:text-destructive"
                        onClick={() => removeMedication(index)}
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="14"
                          height="14"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M18 6 6 18" />
                          <path d="m6 6 12 12" />
                        </svg>
                      </Button>
                    </Badge>
                  ))}
                </div>
              </FormItem>

              <FormField
                control={form.control}
                name="disabilities"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Disabilities</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="List any disabilities that may require special consideration"
                        className="resize-none"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="specialNeeds"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Special Conditions or Needs</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Describe any special conditions or needs"
                        className="resize-none"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <DialogFooter>
                <DialogClose asChild>
                  <Button type="button" variant="outline">
                    Cancel
                  </Button>
                </DialogClose>
                <Button type="submit">
                  {editingMember ? "Update" : "Add"} Family Member
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default FamilyCreation;
