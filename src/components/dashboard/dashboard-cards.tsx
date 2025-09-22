import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Bell, Users, FileText, CheckSquare } from "lucide-react"
import { dashboardCardsData } from "@/lib/data"
import Link from "next/link"

const iconMap = {
  approvals: Bell,
  students: Users,
  activities: CheckSquare,
  portfolios: FileText,
}

export default function DashboardCards() {
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
      {dashboardCardsData.map((card) => {
        const Icon = iconMap[card.icon as keyof typeof iconMap];
        return (
          <Card key={card.title} className="rounded-2xl border p-6 shadow-lg transition-all duration-300 ease-in-out hover:shadow-2xl hover:-translate-y-1 hover:ring-2 hover:ring-primary/50">
            <Link href={card.link}>
                <div className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <h3 className="text-sm font-medium text-gray-500">{card.title}</h3>
                    <div className="rounded-full bg-primary/10 p-2">
                        <Icon className="h-4 w-4 text-primary" />
                    </div>
                </div>
                <div>
                    <div className="text-3xl font-bold text-gray-900">{card.value}</div>
                    <p className="text-xs text-muted-foreground">{card.description}</p>
                </div>
            </Link>
          </Card>
        )
      })}
    </div>
  )
}
