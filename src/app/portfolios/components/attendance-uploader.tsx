
"use client";

import { useState } from "react";
import { rtdb } from "@/lib/firebase";
import { ref, set } from "firebase/database";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Loader2, Upload } from "lucide-react";
import * as XLSX from "xlsx";

export default function AttendanceUploader() {
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const { toast } = useToast();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFile(e.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      toast({
        title: "No File Selected",
        description: "Please select an Excel file to upload.",
        variant: "destructive",
      });
      return;
    }

    setIsUploading(true);
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: "array" });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData: any[] = XLSX.utils.sheet_to_json(worksheet);

        // Transform array to the object structure s1, s2, etc.
        const attendanceData: { [key: string]: any } = {};
        jsonData.forEach((row, index) => {
            // Recalculate avg_percentage to ensure it is correct
            const subjects = ['sub1', 'sub2', 'sub3', 'sub4', 'sub5'];
            let total = 0;
            let count = 0;
            subjects.forEach(sub => {
                if(typeof row[sub] === 'number') {
                    total += row[sub];
                    count++;
                }
            });
            const avg_percentage = count > 0 ? total / count : 0;

            attendanceData[`s${index + 1}`] = {
                ...row,
                avg_percentage: parseFloat(avg_percentage.toFixed(2))
            };
        });
        
        const attendanceRef = ref(rtdb, "attendance");
        await set(attendanceRef, attendanceData);

        toast({
          title: "Upload Successful",
          description: "Attendance data has been updated.",
        });
      } catch (error) {
        console.error("Error uploading attendance data: ", error);
        toast({
          title: "Upload Failed",
          description: "There was an error processing your file. Please check the format and try again.",
          variant: "destructive",
        });
      } finally {
        setIsUploading(false);
        setFile(null);
      }
    };
    reader.readAsArrayBuffer(file);
  };

  return (
    <Card className="max-w-2xl rounded-2xl border shadow-lg transition-all duration-300 ease-in-out hover:shadow-2xl hover:-translate-y-1 hover:ring-2 hover:ring-primary/50 bg-gradient-to-br from-card to-background">
      <CardHeader>
        <CardTitle>Upload Attendance Data</CardTitle>
        <CardDescription>
          Select an Excel file with student attendance records to populate the database.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex w-full max-w-sm items-center gap-2">
            <Input id="attendance-file" type="file" onChange={handleFileChange} accept=".xlsx, .xls" />
        </div>
        <Button onClick={handleUpload} disabled={!file || isUploading}>
          {isUploading ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Upload className="mr-2 h-4 w-4" />
          )}
          {isUploading ? "Uploading..." : "Upload File"}
        </Button>
      </CardContent>
    </Card>
  );
}
