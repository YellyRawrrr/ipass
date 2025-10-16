import { Document, Page, Text, View, StyleSheet, Image } from '@react-pdf/renderer';
import logo from '../img/ncip-logo.png'; // Update path if needed
// Removed locationFormatter - using direct destination field

const styles = StyleSheet.create({
  page: {
    paddingTop: 36,    // 0.5 inch margin top
    paddingBottom: 36, // 0.5 inch margin bottom
    paddingLeft: 36,   // 0.5 inch margin left
    paddingRight: 36,  // 0.5 inch margin right
    fontSize: 12,
    fontFamily: 'Helvetica',
    margin: 0,
  },
  container: {
    borderWidth: 1,
    borderColor: '#000000',
    padding: 18, // 0.25 inch padding inside border
    minHeight: '100%',
  },
  header: {
    marginBottom: 6,
    alignItems: 'center',
  },
  heading1: {
    fontSize: 10,
    textAlign: 'center',
    textTransform: 'uppercase',
  },
  heading2: {
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
    textTransform: 'uppercase',
  },
  banner: {
    backgroundColor: '#C0392B',
    paddingVertical: 5,
    paddingHorizontal: 10,
    marginVertical: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heading3: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textTransform: 'uppercase',
  },
  logo: {
    width: 40,
    height: 40,
    marginBottom: 3,
    alignSelf: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 4,
    flexWrap: 'wrap',
  },
  row1: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginBottom: 4,
  },
  label: {
    width: '35%',
    fontWeight: 'bold',
    fontSize: 12,
  },
  colon: {
    width: '5%',
    fontWeight: 'bold',
    fontSize: 12,
  },
  valueBold: {
    width: '60%',
    fontWeight: 'bold',
    fontSize: 12,
  },
  label1: {
    fontWeight: 'bold',
    fontSize: 12,
  },
  value1: {
    fontWeight: 'normal',
    fontSize: 12,
  },
  table: {
    display: 'table',
    width: '100%',
    borderStyle: 'solid',
    borderWidth: 1,
    borderColor: '#000',
  },
  tableRow: {
    flexDirection: 'row',
  },
  cell: {
    padding: 3,
    fontSize: 11,
  },
  headertable: {
    fontWeight: 'bold',
  },
  centerText: {
    textAlign: 'center',
    fontSize: 11,
  },
});

// Reusable Header component
const Header = () => (
  <View>
    <Image src={logo} style={styles.logo} />
    <View style={styles.header}>
      <Text style={styles.heading1}>Republic of the Philippines</Text>
      <Text style={styles.heading1}>Office of the President</Text>
      <Text style={styles.heading2}>National Commission on Indigenous Peoples</Text>
    </View>
  </View>
);

export default function TravelOrderPDF({ data }) {
  const { itineraries = [], transportation = {} } = data;
  
  // Debug logging
  console.log('PDF Data - Transportation Map:', transportation);
  console.log('PDF Data - Itineraries:', itineraries);
  if (itineraries.length > 0) {
    console.log('First itinerary item:', itineraries[0]);
    console.log('First item transportation ID:', itineraries[0].transportation);
    console.log('Transportation lookup result:', transportation[itineraries[0].transportation]);
  }

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.container}>
          <Header />

        {/* Filing Details */}
        <View style={styles.row1}>
          <Text style={styles.label1}>Mode of Filing:</Text>
          <Text style={styles.value1}>{data.mode_of_filing}</Text>
        </View>
        <View style={styles.row1}>
          <Text style={styles.label1}>Date:</Text>
          <Text style={styles.value1}>{data.date_of_filing}</Text>
        </View>
        <View style={styles.row1}>
          <Text style={styles.label1}>Fund Cluster:</Text>
          <Text style={styles.value1}>{data.fund_cluster}</Text>
        </View>

        {/* Travel Order Banner */}
        <View style={styles.banner}>
          <Text style={styles.heading3}>Travel Order</Text>
        </View>

        {/* Travel Order Details */}
        <View style={styles.row}>
          <Text style={styles.label}>Employee</Text>
          <Text style={styles.colon}>:</Text>
          <Text style={styles.valueBold}>
            {Array.isArray(data.employee_names) 
              ? data.employee_names.join(', ') 
              : data.employee_names || 'N/A'
            }
          </Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Official Station</Text>
          <Text style={styles.colon}>:</Text>
          <Text style={styles.valueBold}>{data.official_station || 'N/A'}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Date/s of Official Travel</Text>
          <Text style={styles.colon}>:</Text>
          <Text style={styles.valueBold}>
            {data.date_travel_from} to {data.date_travel_to}
          </Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Place/s of Travel</Text>
          <Text style={styles.colon}>:</Text>
          <Text style={styles.valueBold}>{data.destination || ''}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Purpose/s of Travel</Text>
          <Text style={styles.colon}>:</Text>
          <Text style={styles.valueBold}>{data.purpose}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Specific Role/s</Text>
          <Text style={styles.colon}>:</Text>
          <Text style={styles.valueBold}>{data.specific_role || 'N/A'}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Distance (in KM)</Text>
          <Text style={styles.colon}>:</Text>
          <Text style={styles.valueBold}>{data.distance || 'N/A'}</Text>
        </View>

        {/* Appendix 45 and Itinerary Banner */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 20 }}>
          <View style={{ flex: 1 }}></View>
          <View style={{ flex: 1, alignItems: 'flex-end' }}>
            <Text style={[styles.valueBold, { fontSize: 10, textAlign: 'right' }]}>
              Appendix 45
            </Text>
          </View>
        </View>
        <View style={styles.banner}>
          <Text style={styles.heading3}>Itinerary of Travel</Text>
        </View>

        {/* Itinerary Table */}
        <View style={styles.table}>
          {/* Table Header */}
          <View style={[styles.tableRow, { borderBottomWidth: 1 }]}>  
            <Text style={[styles.cell, styles.headertable, { width: '11%', borderRightWidth: 1 }]}>Date</Text>
            <Text style={[styles.cell, styles.headertable, { width: '15%', borderRightWidth: 1 }]}>Destination</Text>
            <Text style={[styles.cell, styles.headertable, { width: '11%', borderRightWidth: 1 }]}>Departure</Text>
            <Text style={[styles.cell, styles.headertable, { width: '11%', borderRightWidth: 1 }]}>Arrival</Text>
            <Text style={[styles.cell, styles.headertable, { width: '13%', borderRightWidth: 1 }]}>Means of Transportation</Text>
            <Text style={[styles.cell, styles.headertable, { width: '13%', borderRightWidth: 1 }]}>Transpo</Text>
            <Text style={[styles.cell, styles.headertable, { width: '9%', borderRightWidth: 1 }]}>Per Diem</Text>
            <Text style={[styles.cell, styles.headertable, { width: '9%', borderRightWidth: 1 }]}>Others</Text>
            <Text style={[styles.cell, styles.headertable, { width: '8%' }]}>Total</Text>
          </View>

          {/* Table Rows */}
          {itineraries.map((item, idx) => (
            <View key={idx} style={[styles.tableRow, { borderBottomWidth: 1 }]}>  
              <Text style={[styles.cell, { width: '11%', borderRightWidth: 1 }]}>{item.itinerary_date}</Text>
              <Text style={[styles.cell, { width: '15%', borderRightWidth: 1 }]}>{item.destination_display || item.destination || ''}</Text>
              <Text style={[styles.cell, { width: '11%', borderRightWidth: 1 }]}>{item.departure_time}</Text>
              <Text style={[styles.cell, { width: '11%', borderRightWidth: 1 }]}>{item.arrival_time}</Text>
              <Text style={[styles.cell, { width: '13%', borderRightWidth: 1 }]}>
                {(() => {
                  console.log('PDF - Processing transportation for item:', item);
                  console.log('PDF - Item transportation ID:', item.transportation, typeof item.transportation);
                  console.log('PDF - Available transportation keys:', Object.keys(transportation));
                  
                  if (!item.transportation) {
                    console.log('PDF - No transportation ID found');
                    return 'N/A';
                  }
                  
                  // Try different key formats
                  const transportId = item.transportation;
                  const transportObj = transportation[transportId] || transportation[String(transportId)] || transportation[Number(transportId)];
                  
                  console.log('PDF - Lookup result:', transportObj);
                  
                  if (transportObj) {
                    // Handle both cases: object with means_of_transportation property or direct string
                    const transportationName = typeof transportObj === 'string' 
                      ? transportObj 
                      : transportObj.means_of_transportation;
                    console.log('PDF - Transportation name:', transportationName);
                    return transportationName || 'N/A';
                  } else {
                    console.log('PDF - Transportation object not found');
                    return 'N/A';
                  }
                })()}
              </Text>
              <Text style={[styles.cell, { width: '13%', borderRightWidth: 1 }]}>{item.transportation_allowance || '0.00'}</Text>
              <Text style={[styles.cell, { width: '9%', borderRightWidth: 1 }]}>{item.per_diem || '0.00'}</Text>
              <Text style={[styles.cell, { width: '9%', borderRightWidth: 1 }]}>{item.other_expense || '0.00'}</Text>
              <Text style={[styles.cell, { width: '8%' }]}>{item.total_amount || '0.00'}</Text>
            </View>
          ))}
        </View>

        {/* Prepared By Section */}
        <View style={[styles.row, { marginTop: 15 }]}>
          <Text style={styles.label}>Prepared by</Text>
        </View>
        <View style={[styles.row, { marginTop: 20, marginLeft: 20 }]}>
          <Text style={styles.valueBold}>{data.prepared_by_name || 'N/A'}</Text>
        </View>
        <View style={[styles.row, { marginTop: 5, marginLeft: 20 }]}>
          <Text style={styles.valueBold}>{data.prepared_by_position || 'N/A'}</Text>
        </View>
        
        {/* Previous Approver Signature Section */}
        {data.previousApproverSignature && (
          <View style={{ marginTop: 20, marginLeft: 0, marginRight: 0, width: '100%' }}>
            <View style={[styles.row, { marginTop: 10, marginLeft: 20 }]}>
              <Text style={styles.label}>Approved by</Text>
            </View>
            <View style={[styles.row, { marginTop: 20, marginLeft: 20 }]}>
              <Text style={styles.valueBold}>{data.previousApproverSignature.signed_by?.full_name || 'N/A'}</Text>
            </View>
            <View style={[styles.row, { marginTop: 5, marginLeft: 20 }]}>
              <Text style={styles.valueBold}>{data.previousApproverSignature.signed_by?.user_level || 'N/A'}</Text>
            </View>
            {data.previousApproverSignature.signature_photo && (
              <View style={{ marginTop: 10, marginLeft: 20, marginRight: 20 }}>
                <Text style={[styles.valueBold, { fontSize: 10, fontStyle: 'italic' }]}>
                  Signature: {data.previousApproverSignature.signature_photo.split('/').pop()}
                </Text>
                <Text style={[styles.valueBold, { fontSize: 9, fontStyle: 'italic', marginTop: 2 }]}>
                  (Signature file attached)
                </Text>
              </View>
            )}
          </View>
        )}
        
        <View style={{ marginTop: 20, marginLeft: 0, marginRight: 0, width: '100%' }}>
          <Text style={[styles.valueBold, { fontSize: 11, lineHeight: 1.2, textAlign: 'left', paddingLeft: 15, paddingRight: 15 }]}>
            Traveling expenses shall be subject to EO 77. All expenses necessary for the travel shall be charged to the
          </Text>
          <View style={{ marginTop: 4, marginLeft: 15 }}>
            <Text style={[styles.valueBold, { textDecoration: 'underline', fontSize: 13 }]}>
              {data.fund_cluster || 'N/A'}
            </Text>
          </View>
          <View style={{ marginTop: 2, marginLeft: 15 }}>
            <Text style={[styles.valueBold, { fontSize: 10, fontStyle: 'italic' }]}>
              (Source of fund)
            </Text>
          </View>
          <View style={{ marginTop: 6, marginLeft: 0 }}>
            <Text style={[styles.valueBold, { fontSize: 11, lineHeight: 1.2, textAlign: 'left', paddingLeft: 15, paddingRight: 15 }]}>
              It is understood that a report shall be submitted upon completion of this travel.
            </Text>
          </View>
          <View style={{ marginTop: 12, flexDirection: 'row', justifyContent: 'space-between' }}>
            <View style={{ marginLeft: 12, flex: 1 }}>
              <Text style={[styles.valueBold, { fontSize: 11, lineHeight: 1.4, textAlign: 'left' }]}>
                I certify that:{'\n'}
                (1) I have reviewed the foregoing itinerary{'\n'}
                (2) The travel is necessary for the service;{'\n'}
                (3) The period covered is reasonable; and{'\n'}
                (4) The expenses claimed are proper.
              </Text>
            </View>
            <View style={{ marginRight: 15, flex: 1, alignItems: 'flex-end' }}>
              <Text style={[styles.valueBold, { fontSize: 11, lineHeight: 1.4, textAlign: 'left' }]}>
                Action Taken:{'\n'}
                [ ]  Approved:{'\n'}
                  [ ]  On Official Time{'\n'}
                  [ ]  On Official Business{'\n'}
                [ ]  Disapproved due to __________
              </Text>
            </View>
          </View>
        </View>
        </View>
      </Page>
    </Document>
  );
}
