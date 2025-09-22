import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { CheckCircle, Clock, TrendingUp, XCircle } from "lucide-react"

const analyticsCardsData = [
  {
    title: 'Total Activities Logged',
    value: '1,234',
    icon: TrendingUp,
    description: '+12% from last month',
  },
  {
    title: 'Approved Activities',
    value: '987',
    icon: CheckCircle,
    description: '80% approval rate',
  },
  {
    title: 'Pending Review',
    value: '125',
    icon: Clock,
    description: 'Waiting for faculty action',
  },
  {
    title: 'Rejection Rate',
    value: '5.8%',
    icon: XCircle,
    description: '-1.2% from last month',
  },
];


export default function AnalyticsCards() {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {analyticsCardsData.map((card) => {
        const Icon = card.icon;
        return (
          <Card key={card.title} className="rounded-2xl shadow-lg">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{card.title}</CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{card.value}</div>
                <p className="text-xs text-muted-foreground">{card.description}</p>
              </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
