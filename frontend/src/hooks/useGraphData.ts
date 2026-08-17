import { useEffect, useState } from "react";
import { AnalyticsPayload, NetworkPayload } from "../data/types";
import { fetchAnalytics, fetchNetwork } from "../api/client";

export function useGraphData() {
  const [network, setNetwork] = useState<NetworkPayload | null>(null);
  const [analytics, setAnalytics] = useState<AnalyticsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    Promise.all([fetchNetwork(), fetchAnalytics()])
      .then(([net, an]) => {
        if (!mounted) return;
        setNetwork(net);
        setAnalytics(an);
      })
      .catch(() => {
        if (mounted) setError("Unable to load network.");
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  return { network, analytics, loading, error };
}
