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
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {dashboardCardsData.map((card) => {
        const Icon = iconMap[card.icon as keyof typeof iconMap];
        return (
          <Card key={card.title} className="rounded-2xl shadow-lg transition-transform hover:scale-105">
            <Link href={card.link}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{card.title}</CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{card.value}</div>
                <p className="text-xs text-muted-foreground">{card.description}</p>
              </CardContent>
            </Link>
          </Card>
        )
      })}
    </div>
  )
}
