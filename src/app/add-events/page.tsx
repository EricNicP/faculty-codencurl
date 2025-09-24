
"use client";

import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { rtdb } from "@/lib/firebase";
import { ref, push, serverTimestamp } from "firebase/database";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { CalendarIcon, Loader2, Users } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import type { Student } from "@/lib/types";
import { useStudents } from "@/hooks/useStudents";
import Image from "next/image";

const eventSchema = z.object({
  type: z.string().min(1, "Category is required"),
  title: z.string().min(3, "Title must be at least 3 characters"),
  date: z.date({ required_error: "A date is required." }),
  description: z.string().min(10, "Description must be at least 10 characters"),
  keywords: z.string().min(1, "Keywords are required"),
  noOfAttendees: z.coerce.number().min(1, "Number of attendees is required"),
});

export default function AddEventsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const { students } = useStudents();
  const [isLoading, setIsLoading] = useState(false);
  const [matchedStudents, setMatchedStudents] = useState<Student[]>([]);

  const form = useForm<z.infer<typeof eventSchema>>({
    resolver: zodResolver(eventSchema),
    defaultValues: {
      type: "",
      title: "",
      description: "",
      keywords: "",
      noOfAttendees: 0,
    },
  });

  const findInterestedStudents = (eventKeywords: string[]) => {
    const matched: Student[] = [];
    const lowerCaseKeywords = eventKeywords.map(k => k.toLowerCase().trim());

    if (!students || students.length === 0) return;

    students.forEach(student => {
      const lowerCaseInterests = (student.interests || []).map(i => i.toLowerCase().trim());
      const isMatch = lowerCaseKeywords.some(keyword => lowerCaseInterests.includes(keyword));

      if (isMatch) {
        matched.push(student);
      }
    });

    setMatchedStudents(matched);
  };


  const onSubmit = async (values: z.infer<typeof eventSchema>) => {
    if (!user) {
      toast({
        title: "Error",
        description: "You must be logged in to create an event.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    setMatchedStudents([]);
    try {
      const eventsRef = ref(rtdb, `events`);
      const eventKeywords = values.keywords.split(',').map(k => k.trim());
      
      await push(eventsRef, {
        ...values,
        date: format(values.date, "yyyy-MM-dd"),
        keywords: eventKeywords,
        image: "" // Image field is in the structure, but we don't have an upload mechanism
      });

      toast({
        title: "Event Created",
        description: "The event has been successfully added.",
      });

      findInterestedStudents(eventKeywords);
      form.reset();
    } catch (error) {
      console.error("Error adding event: ", error);
      toast({
        title: "Error",
        description: "Failed to create event. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold tracking-tight">Add New Event</h1>
      <div className="grid gap-8 md:grid-cols-2">
        <Card className="max-w-2xl rounded-2xl border shadow-lg">
          <CardHeader>
            <CardTitle>Event Details</CardTitle>
            <CardDescription>
              Fill out the form below to create a new event.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Conferences and workshops attended">Conferences and workshops attended</SelectItem>
                          <SelectItem value="Certifications earned">Certifications earned</SelectItem>
                          <SelectItem value="Club activities and volunteering efforts">Club activities and volunteering efforts</SelectItem>
                          <SelectItem value="Competitions and academic contests">Competitions and academic contests</SelectItem>
                          <SelectItem value="Leadership roles and internships">Leadership roles and internships</SelectItem>
                          <SelectItem value="Community services done">Community services done</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Event Title</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Introduction to AI" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="date"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>Date</FormLabel>
                        <Popover>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant={"outline"}
                                className={cn(
                                  "pl-3 text-left font-normal",
                                  !field.value && "text-muted-foreground"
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
                                date < new Date(new Date().setHours(0,0,0,0))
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
                      name="noOfAttendees"
                      render={({ field }) => (
                      <FormItem>
                          <FormLabel>Number of Attendees</FormLabel>
                          <FormControl>
                          <Input type="number" placeholder="e.g., 50" {...field} />
                          </FormControl>
                          <FormMessage />
                      </FormItem>
                      )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="keywords"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Keywords</FormLabel>
                      <FormControl>
                        <Input placeholder="AI, ML, Data Science (comma-separated)" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Provide a detailed description of the event..."
                          className="min-h-[120px]"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button type="submit" disabled={isLoading}>
                  {isLoading && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Create Event
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        {matchedStudents.length > 0 && (
          <Card className="rounded-2xl border shadow-lg">
            <CardHeader>
              <CardTitle>Interested Students</CardTitle>
              <CardDescription>
                These students may be interested in this event based on their profiles.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-4">
                {matchedStudents.map(student => (
                  <li key={student.id} className="flex items-center gap-4">
                    <Image
                      src={student.avatarUrl}
                      width={40}
                      height={40}
                      alt={student.name}
                      className="rounded-full"
                      data-ai-hint="student avatar"
                    />
                    <div>
                      <p className="font-medium">{student.name}</p>
                      <p className="text-sm text-muted-foreground">{student.email}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}
        {matchedStudents.length === 0 && !isLoading && form.formState.isSubmitSuccessful && (
           <Card className="rounded-2xl border shadow-lg">
            <CardHeader>
              <CardTitle>Interested Students</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-center justify-center h-64 text-center">
                <Users className="w-12 h-12 text-muted-foreground" />
                <p className="mt-4 text-muted-foreground">No students found with matching interests for this event.</p>
            </CardContent>
           </Card>
        )}
      </div>
    </div>
  );
}

