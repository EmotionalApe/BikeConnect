import * as Location from 'expo-location';
import { useEffect, useRef, useState } from 'react';
import {
    Linking,
    Platform,
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import MapView, {
    Marker,
    Region,
} from 'react-native-maps';

type RiderStatus =
  | 'riding'
  | 'refueling'
  | 'snacking'
  | 'washroom';

type Rider = {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  status: RiderStatus;
};

const dummyRiders: Rider[] = [
  {
    id: '1',
    name: 'Shreyas',
    latitude: 17.3985,
    longitude: 78.3375,
    status: 'riding',
  },
  {
    id: '2',
    name: 'Yashraj',
    latitude: 17.4035,
    longitude: 78.3440,
    status: 'refueling',
  },
  {
    id: '3',
    name: 'Prasad',
    latitude: 17.3856,
    longitude: 78.3303,
    status: 'riding',
  },
  {
    id: '4',
    name: 'Sankalp',
    latitude: 17.4070,
    longitude: 78.3550,
    status: 'snacking',
  },
];

const statusConfig: Record<
  RiderStatus,
  {
    label: string;
    color: string;
    pinColor: string;
  }
> = {
  riding: {
    label: 'Riding',
    color: Platform.select({ ios: '#34C759', android: '#34A853', default: '#22C55E' }),
    pinColor: 'green',
  },

  refueling: {
    label: 'Refueling',
    color: Platform.select({ ios: '#FFCC00', android: '#FBBC04', default: '#EAB308' }),
    pinColor: 'yellow',
  },

  snacking: {
    label: 'Snacking',
    color: Platform.select({ ios: '#FF9500', android: '#F97316', default: '#F97316' }),
    pinColor: 'orange',
  },

  washroom: {
    label: 'Washroom',
    color: Platform.select({ ios: '#FF3B30', android: '#EA4335', default: '#EF4444' }),
    pinColor: 'red',
  },
};

export default function RideMapScreen() {
  const mapRef = useRef<MapView>(null);

  const [location, setLocation] =
    useState<Location.LocationObject | null>(null);

  const [region, setRegion] =
    useState<Region | null>(null);

  const [isPanelOpen, setIsPanelOpen] =
    useState(false);

  const [selectedRider, setSelectedRider] =
    useState<Rider | null>(null);

  // Your current status
  const [myStatus, setMyStatus] =
    useState<RiderStatus>('riding');

  // Whether the status selector is open
  const [isStatusMenuOpen, setIsStatusMenuOpen] =
    useState(false);

  /*
   * =============================
   * GET DIRECTIONS
   * =============================
   */

  const handleGetDirections = async () => {
    if (!selectedRider) {
      return;
    }

    const {
      latitude,
      longitude,
    } = selectedRider;

    const url =
      Platform.OS === 'ios'
        ? `http://maps.apple.com/?daddr=${latitude},${longitude}&dirflg=d`
        : `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`;

    try {
      await Linking.openURL(url);
    } catch (error) {
      console.error(
        'Could not open maps:',
        error
      );
    }
  };

  /*
   * =============================
   * GO TO MY LOCATION
   * =============================
   */

  const goToMyLocation = () => {
    if (!location) {
      return;
    }

    // Close other UI
    setSelectedRider(null);
    setIsPanelOpen(false);
    setIsStatusMenuOpen(false);

    mapRef.current?.animateToRegion(
      {
        latitude:
          location.coords.latitude,

        longitude:
          location.coords.longitude,

        latitudeDelta: 0.015,
        longitudeDelta: 0.015,
      },

      500
    );
  };

  /*
   * =============================
   * CHANGE MY STATUS
   * =============================
   */

  const handleStatusChange = (
    status: RiderStatus
  ) => {
    setMyStatus(status);
    setIsStatusMenuOpen(false);

    /*
     * Later this will send the status
     * to the FastAPI backend.
     */
    console.log(
      'My status changed to:',
      status
    );
  };

  /*
   * =============================
   * GPS TRACKING
   * =============================
   */

  useEffect(() => {
    let subscription:
      | Location.LocationSubscription
      | null = null;

    const startLocationTracking =
      async () => {
        const {
          status,
        } =
          await Location.requestForegroundPermissionsAsync();

        if (status !== 'granted') {
          console.log(
            'Location permission denied'
          );
          return;
        }

        /*
         * Get initial location.
         */
        const currentLocation =
          await Location.getCurrentPositionAsync(
            {
              accuracy:
                Location.Accuracy.High,
            }
          );

        setLocation(currentLocation);

        /*
         * Initial map region.
         */
        setRegion({
          latitude:
            currentLocation.coords.latitude,

          longitude:
            currentLocation.coords.longitude,

          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        });

        /*
         * Continue receiving location
         * updates.
         *
         * Approximately every 5 seconds
         * OR after moving 10 meters.
         */
        subscription =
          await Location.watchPositionAsync(
            {
              accuracy:
                Location.Accuracy.High,

              timeInterval: 5000,

              distanceInterval: 10,
            },

            (newLocation) => {
              setLocation(newLocation);
            }
          );
      };

    startLocationTracking();

    return () => {
      subscription?.remove();
    };
  }, []);

  /*
   * =============================
   * RIDER SELECTION
   * =============================
   */

  const handleRiderPress = (
    rider: Rider
  ) => {
    setSelectedRider(rider);

    setIsPanelOpen(false);

    setIsStatusMenuOpen(false);

    mapRef.current?.animateToRegion(
      {
        latitude: rider.latitude,
        longitude: rider.longitude,

        latitudeDelta: 0.015,
        longitudeDelta: 0.015,
      },

      500
    );
  };

  /*
   * =============================
   * CLEAR RIDER
   * =============================
   */

  const clearSelectedRider = () => {
    setSelectedRider(null);
  };

  /*
   * =============================
   * WAIT FOR GPS
   * =============================
   */

  if (!region) {
    return (
      <View
        style={
          styles.loadingContainer
        }
      >
        <Text
          style={
            styles.loadingText
          }
        >
          Getting your location...
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>

      {/* ========================= */}
      {/* MAP */}
      {/* ========================= */}

      <MapView
        ref={mapRef}
        style={styles.map}
        initialRegion={region}
        showsUserLocation={false}
        showsMyLocationButton
      >

        {/* ========================= */}
        {/* YOUR MARKER */}
        {/* ========================= */}

        {location && (
        <Marker
            coordinate={{
            latitude:
                location.coords.latitude,

            longitude:
                location.coords.longitude,
            }}
            pinColor="blue"
            title="You"
            description={
            statusConfig[
                myStatus
            ].label
            }
            onPress={
            goToMyLocation
            }
        />
        )}

        {/* ========================= */}
        {/* OTHER RIDERS */}
        {/* ========================= */}

        {dummyRiders.map(
          (rider) => {
            const status =
              statusConfig[
                rider.status
              ];

            return (
              <Marker
                key={rider.id}
                coordinate={{
                  latitude:
                    rider.latitude,

                  longitude:
                    rider.longitude,
                }}
                pinColor={
                  status.pinColor
                }
                title={
                  rider.name
                }
                description={
                  status.label
                }
                onPress={() =>
                  handleRiderPress(
                    rider
                  )
                }
              />
            );
          }
        )}
      </MapView>
        {/* ========================= */}
        {/* MY STATUS */}
        {/* ========================= */}

        <Pressable
        style={styles.myStatusBadge}
        onPress={() => {
            setSelectedRider(null);
            setIsStatusMenuOpen(!isStatusMenuOpen);
        }}
        >
        <View
            style={[
            styles.statusDot,
            {
                backgroundColor:
                statusConfig[myStatus].color,
            },
            ]}
        />

        <Text style={styles.myStatusText}>
            {statusConfig[myStatus].label}
        </Text>

        <Text style={styles.myStatusChevron}>
            {isStatusMenuOpen ? '⌃' : '⌄'}
        </Text>
        </Pressable>

        {isStatusMenuOpen && (
        <View style={styles.mapStatusOptions}>
            {(Object.keys(statusConfig) as RiderStatus[]).map(
            (status) => {
                const config = statusConfig[status];

                const isActive = myStatus === status;

                return (
                <Pressable
                    key={status}
                    style={[
                    styles.mapStatusOption,
                    isActive &&
                        styles.mapStatusOptionActive,
                    ]}
                    onPress={() => {
                    handleStatusChange(status);
                    }}
                >
                    <View
                    style={[
                        styles.statusDot,
                        {
                        backgroundColor: config.color,
                        },
                    ]}
                    />

                    <Text style={styles.mapStatusOptionText}>
                    {config.label}
                    </Text>

                    {isActive && (
                    <Text style={styles.checkmark}>
                        ✓
                    </Text>
                    )}
                </Pressable>
                );
            }
            )}
        </View>
        )}

      {/* ========================= */}
      {/* SELECTED RIDER CARD */}
      {/* ========================= */}

      {selectedRider && (
        <View
          style={
            styles.selectedRiderCard
          }
        >

          <View
            style={
              styles.selectedRiderHeader
            }
          >

            <View>
              <Text
                style={
                  styles.selectedRiderName
                }
              >
                {
                  selectedRider.name
                }
              </Text>

              <View
                style={
                  styles.selectedStatusRow
                }
              >

                <View
                  style={[
                    styles.statusDot,
                    {
                      backgroundColor:
                        statusConfig[
                          selectedRider
                            .status
                        ].color,
                    },
                  ]}
                />

                <Text
                  style={
                    styles.selectedStatus
                  }
                >
                  {
                    statusConfig[
                      selectedRider
                        .status
                    ].label
                  }
                </Text>

              </View>
            </View>

            <Pressable
              onPress={
                clearSelectedRider
              }
              style={
                styles.closeButton
              }
            >
              <Text
                style={
                  styles.closeButtonText
                }
              >
                ×
              </Text>
            </Pressable>

          </View>

          {/* GET DIRECTIONS */}

          <Pressable
            style={
              styles.directionsButton
            }
            onPress={
              handleGetDirections
            }
          >
            <Text
              style={
                styles.directionsButtonText
              }
            >
              Get Directions
            </Text>
          </Pressable>

        </View>
      )}

      {/* ========================= */}
      {/* BOTTOM RIDE PANEL */}
      {/* ========================= */}

      {!selectedRider && (
        <View
          style={[
            styles.bottomPanel,

            isPanelOpen &&
              styles.bottomPanelOpen,
          ]}
        >

          {/* PANEL HEADER */}

          <Pressable
            style={
              styles.panelHeader
            }
            onPress={() => {
              setIsPanelOpen(
                !isPanelOpen
              );

              setIsStatusMenuOpen(
                false
              );
            }}
          >

            <View>
              <Text
                style={
                  styles.rideTitle
                }
              >
                Hyderabad Ride
              </Text>

              <Text
                style={
                  styles.riderCount
                }
              >
                {dummyRiders.length + 1}{' '}
                riders
              </Text>
            </View>

            <Text
              style={
                styles.chevron
              }
            >
              {isPanelOpen
                ? '⌄'
                : '⌃'}
            </Text>

          </Pressable>

          {/* ========================= */}
          {/* RIDER LIST */}
          {/* ========================= */}

          {isPanelOpen && (
            <View
              style={
                styles.riderList
              }
            >

              {/* ===================== */}
              {/* YOU */}
              {/* ===================== */}

              <View
                style={
                  styles.myRiderSection
                }
              >

                {/* Your location row */}

                <Pressable
                  style={
                    styles.riderRow
                  }
                  onPress={
                    goToMyLocation
                  }
                >

                  <View
                    style={
                      styles.riderInfo
                    }
                  >

                    <View
                      style={[
                        styles.statusDot,
                        {
                          backgroundColor:
                            statusConfig[
                              myStatus
                            ].color,
                        },
                      ]}
                    />

                    <View>
                      <Text
                        style={
                          styles.riderName
                        }
                      >
                        You
                      </Text>

                      <Text
                        style={
                          styles.myLocationText
                        }
                      >
                        Tap to return to
                        your location
                      </Text>
                    </View>

                  </View>

                  <Text
                    style={
                      styles.locationArrow
                    }
                  >
                    →
                  </Text>

                </Pressable>


              </View>

              {/* ===================== */}
              {/* OTHER RIDERS */}
              {/* ===================== */}

              {dummyRiders.map(
                (rider) => {
                  const status =
                    statusConfig[
                      rider.status
                    ];

                  return (
                    <Pressable
                      key={
                        rider.id
                      }
                      style={
                        styles.riderRow
                      }
                      onPress={() =>
                        handleRiderPress(
                          rider
                        )
                      }
                    >

                      <View
                        style={
                          styles.riderInfo
                        }
                      >

                        <View
                          style={[
                            styles.statusDot,
                            {
                              backgroundColor:
                                status.color,
                            },
                          ]}
                        />

                        <Text
                          style={
                            styles.riderName
                          }
                        >
                          {
                            rider.name
                          }
                        </Text>

                      </View>

                      <Text
                        style={
                          styles.statusText
                        }
                      >
                        {
                          status.label
                        }
                      </Text>

                    </Pressable>
                  );
                }
              )}

            </View>
          )}

        </View>
      )}

    </View>
  );
}

/*
 * =============================
 * STYLES
 * =============================
 */

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  map: {
    flex: 1,
  },

  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  loadingText: {
    fontSize: 16,
    color: '#555',
  },

  /*
   * =========================
   * SELECTED RIDER
   * =========================
   */

  selectedRiderCard: {
    position: 'absolute',

    left: 16,
    right: 16,
    bottom: 24,

    backgroundColor: '#FFFFFF',

    borderRadius: 18,

    padding: 18,

    elevation: 10,

    shadowColor: '#000',

    shadowOffset: {
      width: 0,
      height: 3,
    },

    shadowOpacity: 0.2,
    shadowRadius: 8,
  },

  selectedRiderHeader: {
    flexDirection: 'row',

    justifyContent:
      'space-between',

    alignItems:
      'flex-start',
  },

  selectedRiderName: {
    fontSize: 20,

    fontWeight: '700',

    color: '#111827',
  },

  selectedStatusRow: {
    flexDirection: 'row',

    alignItems: 'center',

    marginTop: 6,
  },

  selectedStatus: {
    fontSize: 14,

    color: '#4B5563',
  },

  closeButton: {
    width: 32,
    height: 32,

    borderRadius: 16,

    backgroundColor:
      '#F3F4F6',

    alignItems: 'center',
    justifyContent:
      'center',
  },

  closeButtonText: {
    fontSize: 24,

    lineHeight: 26,

    color: '#374151',
  },

  /*
   * =========================
   * DIRECTIONS
   * =========================
   */

  directionsButton: {
    marginTop: 18,

    paddingVertical: 14,

    borderRadius: 12,

    backgroundColor:
      '#16A34A',

    alignItems: 'center',
  },

  directionsButtonText: {
    color: '#FFFFFF',

    fontSize: 16,

    fontWeight: '700',
  },

  /*
   * =========================
   * BOTTOM PANEL
   * =========================
   */

  bottomPanel: {
    position: 'absolute',

    left: 0,
    right: 0,
    bottom: 0,

    backgroundColor:
      '#FFFFFF',

    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,

    elevation: 10,

    shadowColor: '#000',

    shadowOffset: {
      width: 0,
      height: -3,
    },

    shadowOpacity: 0.15,
    shadowRadius: 8,
  },

  bottomPanelOpen: {
    paddingBottom: 20,
  },

  panelHeader: {
    minHeight: 75,

    paddingHorizontal: 22,

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent:
      'space-between',
  },

  rideTitle: {
    fontSize: 18,

    fontWeight: '700',

    color: '#111827',
  },

  riderCount: {
    marginTop: 3,

    fontSize: 14,

    color: '#6B7280',
  },

  chevron: {
    fontSize: 28,

    color: '#374151',
  },

  /*
   * =========================
   * RIDER LIST
   * =========================
   */

  riderList: {
    paddingHorizontal: 22,
  },

  riderRow: {
    minHeight: 55,

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent:
      'space-between',

    borderTopWidth: 1,

    borderTopColor:
      '#F3F4F6',
  },

  riderInfo: {
    flexDirection: 'row',

    alignItems: 'center',

    flex: 1,
  },

  riderName: {
    fontSize: 16,

    fontWeight: '600',

    color: '#111827',
  },

  statusText: {
    fontSize: 14,

    color: '#4B5563',
  },

  statusDot: {
    width: 10,
    height: 10,

    borderRadius: 5,

    marginRight: 12,
  },

  /*
   * =========================
   * YOUR RIDER
   * =========================
   */

  myRiderSection: {
    borderTopWidth: 1,
    borderTopColor:
      '#F3F4F6',

    paddingBottom: 8,
  },

  myLocationText: {
    marginTop: 2,

    fontSize: 12,

    color: '#9CA3AF',
  },

  locationArrow: {
    fontSize: 22,

    color: '#16A34A',

    marginRight: 4,
  },


  checkmark: {
    fontSize: 18,

    fontWeight: '700',

    color: '#16A34A',
  },
  myStatusBadge: {
  position: 'absolute',

  top: 60,
  left: 16,

  flexDirection: 'row',
  alignItems: 'center',

  paddingVertical: 10,
  paddingHorizontal: 14,

  backgroundColor: '#FFFFFF',

  borderRadius: 20,

  elevation: 5,

  shadowColor: '#000',
  shadowOffset: {
    width: 0,
    height: 2,
  },
  shadowOpacity: 0.15,
  shadowRadius: 5,
},

myStatusText: {
  marginLeft: 8,

  fontSize: 14,
  fontWeight: '600',

  color: '#111827',
},

myStatusChevron: {
  marginLeft: 8,

  fontSize: 16,

  color: '#6B7280',
},

mapStatusOptions: {
  position: 'absolute',

  top: 108,
  left: 16,

  width: 180,

  backgroundColor: '#FFFFFF',

  borderRadius: 14,

  paddingVertical: 6,

  elevation: 8,

  shadowColor: '#000',
  shadowOffset: {
    width: 0,
    height: 3,
  },
  shadowOpacity: 0.2,
  shadowRadius: 6,
},

mapStatusOption: {
  minHeight: 44,

  paddingHorizontal: 14,

  flexDirection: 'row',
  alignItems: 'center',
},

mapStatusOptionActive: {
  backgroundColor: '#F0FDF4',
},

mapStatusOptionText: {
  flex: 1,

  marginLeft: 8,

  fontSize: 14,

  color: '#374151',
},
});