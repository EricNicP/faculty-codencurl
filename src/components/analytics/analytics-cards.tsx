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
    iconClass: 'text-blue-500'
  },
  {
    title: 'Pending Review',
    value: '125',
    icon: Clock,
    description: 'Waiting for faculty action',
    iconClass: 'text-yellow-500'
  },
  {
    title: 'Rejection Rate',
    value: '5.8%',
    icon: XCircle,
    description: '-1.2% from last month',
    iconClass: 'text-red-500'
  },
];


export default function AnalyticsCards() {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {analyticsCardsData.map((card) => {
        const Icon = card.icon;
        return (
          <Card key={card.title} className="rounded-2xl border shadow-lg transition-all duration-300 ease-in-out hover:shadow-2xl hover:-translate-y-1 hover:ring-2 hover:ring-primary/50">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{card.title}</CardTitle>
                <Icon className={`h-4 w-4 text-muted-foreground ${card.iconClass ?? ''}`} />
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
