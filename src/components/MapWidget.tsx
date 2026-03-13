import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { School, Incident } from '../types';

// Fix Leaflet icon issue
// @ts-ignore
import icon from 'leaflet/dist/images/marker-icon.png';
// @ts-ignore
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});

// Create a red icon for schools with incidents
const redIconUrl = 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png';
let RedIcon = L.icon({
  iconUrl: redIconUrl,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

// Create a green icon for schools with all resolved incidents
const greenIconUrl = 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png';
let GreenIcon = L.icon({
  iconUrl: greenIconUrl,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

interface MapWidgetProps {
  schools: School[];
  incidents: Incident[];
  center?: [number, number];
  zoom?: number;
  className?: string;
}

export default function MapWidget({ schools, incidents, center = [13.7367, 100.5231], zoom = 6, className }: MapWidgetProps) {
  // Filter only schools that have at least one incident
  const schoolsWithIncidents = schools.filter(school => 
    incidents.some(i => i.school_id === school.id)
  );

  return (
    <div className={className}>
      <MapContainer center={center} zoom={zoom} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {schoolsWithIncidents.map((school) => {
          const schoolIncidents = incidents.filter(i => i.school_id === school.id);
          const pendingCount = schoolIncidents.filter(i => i.status === 'pending').length;
          const resolvedCount = schoolIncidents.filter(i => i.status === 'resolved').length;
          const hasPending = pendingCount > 0;
          
          return (
            <Marker 
              key={`school-${school.id}`} 
              position={[school.latitude, school.longitude]}
              icon={hasPending ? RedIcon : GreenIcon}
            >
              <Popup>
                <div className="p-1">
                  <h3 className="font-bold text-slate-800">{school.school_name}</h3>
                  <p className="text-xs text-slate-500">{school.type}</p>
                  <p className="text-xs mt-1">{school.province}</p>
                  <div className="mt-2 pt-2 border-t border-slate-100 flex flex-col gap-1">
                    {pendingCount > 0 && (
                      <p className="text-xs font-bold text-red-600">
                        รอดำเนินการ: {pendingCount} รายการ
                      </p>
                    )}
                    {resolvedCount > 0 && (
                      <p className="text-xs font-bold text-emerald-600">
                        แก้ไขแล้ว: {resolvedCount} รายการ
                      </p>
                    )}
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
