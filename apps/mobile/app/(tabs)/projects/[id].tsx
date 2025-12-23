import { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  TextInput,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Location from 'expo-location';
import { supabase } from '@/lib/supabase';
import { Project, CheckLog, ProjectPhoto, Issue, Measurement } from '@ace-tm/shared';
import { addToQueue } from '@/lib/offline-queue';
import NetInfo from '@react-native-community/netinfo';

export default function ProjectDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [checkLogs, setCheckLogs] = useState<CheckLog[]>([]);
  const [photos, setPhotos] = useState<ProjectPhoto[]>([]);
  const [issues, setIssues] = useState<Issue[]>([]);
  const [measurements, setMeasurements] = useState<Measurement[]>([]);
  const [loading, setLoading] = useState(true);
  const [checkInLoading, setCheckInLoading] = useState(false);
  const [checkOutLoading, setCheckOutLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      const [projectRes, logsRes, photosRes, issuesRes, measurementsRes] = await Promise.all([
        supabase.from('projects').select('*').eq('id', id).single(),
        supabase
          .from('check_logs')
          .select('*')
          .eq('project_id', id)
          .order('created_at', { ascending: false }),
        supabase
          .from('project_photos')
          .select('*')
          .eq('project_id', id)
          .order('created_at', { ascending: false }),
        supabase
          .from('issues')
          .select('*')
          .eq('project_id', id)
          .order('created_at', { ascending: false }),
        supabase
          .from('measurements')
          .select('*')
          .eq('project_id', id)
          .order('created_at', { ascending: false }),
      ]);

      setProject(projectRes.data);
      setCheckLogs(logsRes.data || []);
      setPhotos(photosRes.data || []);
      setIssues(issuesRes.data || []);
      setMeasurements(measurementsRes.data || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getLocation = async (): Promise<{ lat: number; lon: number } | null> => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        return null;
      }

      const location = await Location.getCurrentPositionAsync({});
      return {
        lat: location.coords.latitude,
        lon: location.coords.longitude,
      };
    } catch {
      return null;
    }
  };

  const handleCheckIn = async () => {
    setCheckInLoading(true);
    try {
      const location = await getLocation();
      const netInfo = await NetInfo.fetch();
      const isOnline = netInfo.isConnected;

      const payload = {
        project_id: id,
        lat: location?.lat ?? null,
        lon: location?.lon ?? null,
        location_missing: !location,
        note: null,
      };

      if (isOnline) {
        const apiUrl = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';
        const response = await fetch(`${apiUrl}/api/check-in`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        if (response.ok) {
          Alert.alert('Success', 'Checked in successfully');
          fetchData();
        } else {
          throw new Error('Failed to check in');
        }
      } else {
        const apiUrl = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';
        await addToQueue({
          method: 'POST',
          url: `${apiUrl}/api/check-in`,
          body: payload,
        });
        Alert.alert('Queued', 'Check-in will be synced when online');
      }
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setCheckInLoading(false);
    }
  };

  const handleCheckOut = async () => {
    setCheckOutLoading(true);
    try {
      const location = await getLocation();
      const netInfo = await NetInfo.fetch();
      const isOnline = netInfo.isConnected;

      const payload = {
        project_id: id,
        lat: location?.lat ?? null,
        lon: location?.lon ?? null,
        location_missing: !location,
        note: null,
      };

      if (isOnline) {
        const apiUrl = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';
        const response = await fetch(`${apiUrl}/api/check-out`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        if (response.ok) {
          Alert.alert('Success', 'Checked out successfully');
          fetchData();
        } else {
          throw new Error('Failed to check out');
        }
      } else {
        const apiUrl = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';
        await addToQueue({
          method: 'POST',
          url: `${apiUrl}/api/check-out`,
          body: payload,
        });
        Alert.alert('Queued', 'Check-out will be synced when online');
      }
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setCheckOutLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{project?.project_name}</Text>
        <Text style={styles.subtitle}>{project?.client_name}</Text>
        <Text style={styles.address}>
          {project?.address}, {project?.city}
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Check In/Out</Text>
        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={[styles.button, styles.buttonPrimary]}
            onPress={handleCheckIn}
            disabled={checkInLoading || checkOutLoading}
          >
            {checkInLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Check In</Text>
            )}
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.button, styles.buttonSecondary]}
            onPress={handleCheckOut}
            disabled={checkInLoading || checkOutLoading}
          >
            {checkOutLoading ? (
              <ActivityIndicator color="#222" />
            ) : (
              <Text style={[styles.buttonText, styles.buttonTextSecondary]}>Check Out</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Check Logs</Text>
        {checkLogs.slice(0, 5).map((log) => (
          <View key={log.id} style={styles.logItem}>
            <Text style={styles.logType}>{log.type.replace('_', ' ')}</Text>
            <Text style={styles.logDate}>
              {new Date(log.created_at).toLocaleString()}
            </Text>
            {log.lat && log.lon && (
              <Text style={styles.logLocation}>
                {log.lat.toFixed(6)}, {log.lon.toFixed(6)}
              </Text>
            )}
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Issues ({issues.length})</Text>
        {issues.map((issue) => (
          <View key={issue.id} style={styles.issueItem}>
            <Text style={styles.issueTitle}>{issue.title}</Text>
            <Text style={styles.issueDescription}>{issue.description}</Text>
            <View style={styles.issueMeta}>
              <Text style={styles.issueSeverity}>{issue.severity}</Text>
              <Text style={styles.issueCategory}>{issue.category}</Text>
            </View>
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Measurements ({measurements.length})</Text>
        {measurements.map((measurement) => (
          <View key={measurement.id} style={styles.measurementItem}>
            <Text style={styles.measurementLabel}>{measurement.label}</Text>
            <Text style={styles.measurementValue}>
              {measurement.value} {measurement.unit}
            </Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    backgroundColor: '#fff',
    padding: 16,
    marginBottom: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 4,
  },
  address: {
    fontSize: 14,
    color: '#999',
  },
  section: {
    backgroundColor: '#fff',
    padding: 16,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    flex: 1,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonPrimary: {
    backgroundColor: '#222',
  },
  buttonSecondary: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#222',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  buttonTextSecondary: {
    color: '#222',
  },
  logItem: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  logType: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  logDate: {
    fontSize: 12,
    color: '#999',
    marginBottom: 4,
  },
  logLocation: {
    fontSize: 12,
    color: '#666',
  },
  issueItem: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  issueTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  issueDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  issueMeta: {
    flexDirection: 'row',
    gap: 8,
  },
  issueSeverity: {
    fontSize: 12,
    color: '#999',
  },
  issueCategory: {
    fontSize: 12,
    color: '#999',
  },
  measurementItem: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  measurementLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  measurementValue: {
    fontSize: 18,
    color: '#222',
  },
});

