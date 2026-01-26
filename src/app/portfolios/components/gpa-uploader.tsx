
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

export default function GpaUploader() {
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

        const gpaData: { [key: string]: any } = {};
        jsonData.forEach((row) => {
          if (row.student_id) {
            const studentIdKey = row.student_id;
            const { student_id, ...rest } = row;
            gpaData[studentIdKey] = rest;
          }
        });
        
        const gpaRef = ref(rtdb, "gpa");
        await set(gpaRef, gpaData);

        toast({
          title: "Upload Successful",
          description: "GPA data has been updated.",
        });
      } catch (error) {
        console.error("Error uploading GPA data: ", error);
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
        <CardTitle>Upload GPA Data</CardTitle>
        <CardDescription>
          Select an Excel file with student GPA records to populate the database.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex w-full max-w-sm items-center gap-2">
            <Input id="gpa-file" type="file" onChange={handleFileChange} accept=".xlsx, .xls" />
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
