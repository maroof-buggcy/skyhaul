import { lazy, Suspense, useDeferredValue, useState } from 'react';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { ForecastPanel } from '@/components/ForecastPanel';
import { RouteList } from '@/components/RouteList';
import { TripForm } from '@/components/TripForm';
import { useHeatmap } from '@/hooks/useHeatmap';
import { useTripPlan } from '@/hooks/useTripPlan';
import type { TripPlanRequestDTO } from '@/types/dto/trips';

// The map library is large; load it after the form.
const RouteMap = lazy(async () => {
    const module = await import('@/components/RouteMap');
    return { default: module.RouteMap };
});

export function App() {
    const {
        plan,
        destinationName,
        error,
        isLoading,
        planRoutes,
        selectedIndex,
        selectRoute,
    } = useTripPlan();
    const forecast = useHeatmap();
    const [hour, setHour] = useState(0);
    const [previewIndex, setPreviewIndex] = useState<number | null>(null);

    async function handleSubmit(trip: TripPlanRequestDTO, destination: string) {
        const newPlan = await planRoutes(trip, destination);
        if (newPlan) {
            setHour(0);
            forecast.loadHeatmap(newPlan, trip);
        }
    }
    const shownHour = useDeferredValue(hour);
    const shownPlan = isLoading ? null : plan;

    return (
        <Box sx={{ minHeight: '100vh' }}>
            <Box
                component="header"
                sx={{
                    maxWidth: 1320,
                    mx: 'auto',
                    px: { xs: 2, md: 4 },
                    py: 2.5,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.5,
                }}
            >
                <Box
                    component="svg"
                    viewBox="0 0 48 48"
                    aria-hidden="true"
                    sx={{
                        width: 44,
                        height: 44,
                        color: 'secondary.main',
                        flexShrink: 0,
                    }}
                >
                    <circle cx="24" cy="18" r="9" fill="currentColor" />
                    <path
                        d="M5 31h38M11 38h26"
                        stroke="var(--skyhaul-primary)"
                        strokeWidth="3"
                        strokeLinecap="round"
                    />
                    <path
                        d="M24 3v3M9 10l3 2M39 10l-3 2"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                    />
                </Box>
                <Typography
                    component="span"
                    sx={{
                        fontSize: '1.65rem',
                        fontWeight: 750,
                        letterSpacing: '-0.04em',
                        color: 'primary.main',
                        flex: 1,
                    }}
                >
                    SkyHaul
                </Typography>
                <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{
                        display: { xs: 'none', sm: 'block' },
                        letterSpacing: '0.08em',
                    }}
                >
                    WEATHER FOR THE LONG HAUL
                </Typography>
            </Box>
            <Box
                component="main"
                sx={{ maxWidth: 1320, mx: 'auto', px: { xs: 2, md: 4 }, pb: 5 }}
            >
                <Box
                    sx={{
                        textAlign: 'center',
                        pt: { xs: 2, md: 3 },
                        pb: { xs: 3, md: 4 },
                    }}
                >
                    <Typography variant="overline" color="secondary">
                        A LITTLE CLARITY FOR THE ROAD
                    </Typography>
                    <Typography variant="h1" sx={{ mt: 1, mb: 2 }}>
                        A clearer road{' '}
                        <Box component="span" sx={{ fontStyle: 'italic' }}>
                            ahead.
                        </Box>
                    </Typography>
                    <Typography
                        color="text.secondary"
                        sx={{ maxWidth: 620, mx: 'auto', fontSize: '1.05rem' }}
                    >
                        Find the route that fits your load and the weather. A
                        little more perspective before the next long drive.
                    </Typography>
                </Box>
                <Box
                    component="section"
                    aria-labelledby="trip-heading"
                    sx={{
                        p: { xs: 2.5, md: 4 },
                        mb: 4,
                        bgcolor: 'background.paper',
                        border: 1,
                        borderColor: 'divider',
                        borderRadius: 2,
                    }}
                >
                    <Typography variant="h2" id="trip-heading" sx={{ mb: 3 }}>
                        Where are you headed?
                    </Typography>
                    <TripForm
                        isLoading={isLoading}
                        error={error}
                        onSubmit={handleSubmit}
                    />
                </Box>
                <Box
                    component="section"
                    aria-labelledby="map-heading"
                    sx={{ mb: 4 }}
                >
                    <Box
                        sx={{
                            display: 'flex',
                            alignItems: 'baseline',
                            gap: 2,
                            flexWrap: 'wrap',
                            mb: 2,
                        }}
                    >
                        <Typography
                            id="map-heading"
                            variant="h2"
                            sx={{ flex: 1 }}
                        >
                            The journey, at a glance
                        </Typography>
                        <Typography
                            variant="body2"
                            color="text.secondary"
                            role="status"
                        >
                            {isLoading
                                ? 'Looking at the road ahead…'
                                : `${shownPlan?.routes.length ?? 0} routes to explore`}
                        </Typography>
                    </Box>
                    <Box
                        sx={{
                            borderRadius: 2,
                            overflow: 'hidden',
                            border: 1,
                            borderColor: 'divider',
                            bgcolor: 'background.paper',
                        }}
                    >
                        <Box
                            sx={{
                                height: { xs: 420, md: 500 },
                                position: 'relative',
                            }}
                        >
                            <Suspense fallback={<MapLoading />}>
                                <RouteMap
                                    routes={shownPlan?.routes ?? []}
                                    selectedIndex={selectedIndex}
                                    previewIndex={previewIndex}
                                    heatmap={
                                        shownPlan ? forecast.heatmap : null
                                    }
                                    hour={shownHour}
                                    onSelect={selectRoute}
                                />
                            </Suspense>
                        </Box>
                        {shownPlan ? (
                            <ForecastPanel
                                heatmap={forecast.heatmap}
                                isLoading={forecast.isLoading}
                                error={forecast.error}
                                hour={hour}
                                onHourChange={setHour}
                            />
                        ) : (
                            <Box sx={{ p: 3, bgcolor: 'action.selected' }}>
                                <Typography
                                    variant="body2"
                                    color="text.secondary"
                                >
                                    Your 48-hour corridor forecast will appear
                                    here after you plan a trip.
                                </Typography>
                            </Box>
                        )}
                    </Box>
                </Box>
                {isLoading && <Planning />}
                {shownPlan && (
                    <RouteList
                        routes={shownPlan.routes}
                        destinationName={destinationName}
                        selectedIndex={selectedIndex}
                        onSelect={selectRoute}
                        onPreview={setPreviewIndex}
                    />
                )}
                {!isLoading && !shownPlan && (
                    <Box sx={{ textAlign: 'center', py: 3 }}>
                        <Typography variant="h2" sx={{ mb: 1 }}>
                            A few ways forward.
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            Plan your trip to compare route times, weather risks
                            and the recommended way ahead.
                        </Typography>
                    </Box>
                )}
            </Box>
        </Box>
    );
}

function Planning() {
    return (
        <Stack spacing={1.5} aria-busy="true">
            <Typography variant="body2" role="status">
                Finding truck routes and checking the weather at every
                checkpoint.
            </Typography>
            <Skeleton variant="rounded" height={150} />
            <Skeleton variant="rounded" height={150} />
            <Skeleton variant="rounded" height={150} />
        </Stack>
    );
}

function MapLoading() {
    return (
        <Box
            sx={{
                height: '100%',
                display: 'grid',
                placeItems: 'center',
            }}
        >
            <CircularProgress aria-label="Loading map" />
        </Box>
    );
}
