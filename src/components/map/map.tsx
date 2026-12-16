import React, { useEffect, useMemo, useRef } from 'react';
import {
  Icon,
  Marker,
  layerGroup,
  Map as LeafletMap,
  TileLayer,
} from 'leaflet';
import { PlaceCard, City } from '../../types';
import 'leaflet/dist/leaflet.css';
import { URL_MARKER_DEFAULT, URL_MARKER_CURRENT } from './map-config';

type MapProps = {
  city: City;
  offers: PlaceCard[];
  selectedOfferId: string | null;
};

const MARKER_ICON_SIZE: [number, number] = [40, 40];
const MARKER_ICON_ANCHOR: [number, number] = [20, 40];

const DEFAULT_CUSTOM_ICON = new Icon({
  iconUrl: URL_MARKER_DEFAULT,
  iconSize: MARKER_ICON_SIZE,
  iconAnchor: MARKER_ICON_ANCHOR,
});

const CURRENT_CUSTOM_ICON = new Icon({
  iconUrl: URL_MARKER_CURRENT,
  iconSize: MARKER_ICON_SIZE,
  iconAnchor: MARKER_ICON_ANCHOR,
});

function MapInner({ city, offers, selectedOfferId }: MapProps): JSX.Element {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const markerLayerRef = useRef<ReturnType<typeof layerGroup> | null>(null);
  const markersRef = useRef<Record<string, Marker>>({});
  const prevOfferIdsRef = useRef<string[]>([]);
  const prevSelectedIdRef = useRef<string | null>(null);
  const initialViewRef = useRef(city.location);

  const offerIds = useMemo(() => offers.map((o) => o.id).sort(), [offers]);

  useEffect(() => {
    const container = mapContainerRef.current;

    if (!container) {
      return;
    }

    const instance = new LeafletMap(container, {
      center: {
        lat: initialViewRef.current.latitude,
        lng: initialViewRef.current.longitude,
      },
      zoom: initialViewRef.current.zoom,
    });

    instance.addLayer(
      new TileLayer(
        'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
        {
          attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
        },
      ),
    );

    mapRef.current = instance;
    markerLayerRef.current = layerGroup().addTo(instance);

    return () => {
      instance.remove();
      mapRef.current = null;
      markerLayerRef.current = null;
      markersRef.current = {};
      prevOfferIdsRef.current = [];
    };
  }, []);

  useEffect(() => {
    mapRef.current?.setView(
      [city.location.latitude, city.location.longitude],
      city.location.zoom,
    );
  }, [city.location.latitude, city.location.longitude, city.location.zoom]);

  useEffect(() => {
    const markerLayer = markerLayerRef.current;

    if (!markerLayer) {
      return;
    }

    const currentIds = offerIds;
    const prevIds = prevOfferIdsRef.current;

    const hasChanged =
      currentIds.length !== prevIds.length ||
      currentIds.some((id, index) => id !== prevIds[index]);

    if (!hasChanged) {
      return;
    }

    const currentIdSet = new Set(currentIds);

    prevIds.forEach((id) => {
      if (!currentIdSet.has(id)) {
        markerLayer.removeLayer(markersRef.current[id]);
        delete markersRef.current[id];
      }
    });

    offers.forEach((offer) => {
      if (!markersRef.current[offer.id]) {
        const marker = new Marker(
          {
            lat: offer.location.latitude,
            lng: offer.location.longitude,
          },
          {
            icon:
              offer.id === selectedOfferId
                ? CURRENT_CUSTOM_ICON
                : DEFAULT_CUSTOM_ICON,
          },
        );
        marker.addTo(markerLayer);
        markersRef.current[offer.id] = marker;
      }
    });

    prevOfferIdsRef.current = currentIds;
  }, [offers, offerIds, selectedOfferId]);

  useEffect(() => {
    const prevId = prevSelectedIdRef.current;

    if (prevId !== null && markersRef.current[prevId]) {
      markersRef.current[prevId].setIcon(DEFAULT_CUSTOM_ICON);
    }

    if (selectedOfferId !== null && markersRef.current[selectedOfferId]) {
      markersRef.current[selectedOfferId].setIcon(CURRENT_CUSTOM_ICON);
    }

    prevSelectedIdRef.current = selectedOfferId;
  }, [selectedOfferId]);

  return <div style={{ height: '100%' }} ref={mapContainerRef} />;
}

const Map = React.memo(MapInner);

export default Map;
