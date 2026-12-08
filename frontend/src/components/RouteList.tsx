import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import { RouteCard } from '@/components/RouteCard';
import type { TripPlanResponseRouteDTO } from '@/types/dto/trips';

const ROUTE_OPTIONS = 3;

type RouteListProps = {
    routes: TripPlanResponseRouteDTO[];
    destinationName: string;
    selectedIndex: number;
    onSelect: (index: number) => void;
    onPreview: (index: number | null) => void;
};

export function RouteList({
    routes,
    destinationName,
    selectedIndex,
    onSelect,
    onPreview,
}: RouteListProps) {
    let anyRouteAdvised = false;
    for (const route of routes) {
        if (route.travel_advised) {
            anyRouteAdvised = true;
            break;
        }
    }

    return (
        <Box
            component="section"
            aria-label="Routes"
            sx={{
                display: 'grid',
                gridTemplateColumns: {
                    xs: 'minmax(0, 1fr)',
                    md: 'repeat(3, minmax(0, 1fr))',
                },
                gap: 2,
                alignItems: 'stretch',
            }}
        >
            <Typography variant="h2" sx={{ gridColumn: '1 / -1', mb: 1 }}>
                Choose your way forward
            </Typography>
            {!anyRouteAdvised && (
                <Alert severity="warning" sx={{ gridColumn: '1 / -1' }}>
                    Every route has a stretch where trucks shouldn't travel. Try
                    a later departure.
                </Alert>
            )}
            {routes.length < ROUTE_OPTIONS && (
                <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ gridColumn: '1 / -1' }}
                >
                    Only {routes.length} truck{' '}
                    {routes.length === 1 ? 'route' : 'routes'} found for this
                    trip.
                </Typography>
            )}
            {routes.map((route, index) => (
                <RouteCard
                    key={index}
                    route={route}
                    name={`Route ${index + 1}`}
                    destinationName={destinationName}
                    isSelected={index === selectedIndex}
                    onSelect={() => onSelect(index)}
                    onPreview={(isPreviewing) =>
                        onPreview(isPreviewing ? index : null)
                    }
                />
            ))}
        </Box>
    );
}
