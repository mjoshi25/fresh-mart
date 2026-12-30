package com.asmj.freshmart;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
class OrderTrackingTest {
 @Test void formatsSequentialIdsWithMobile(){assertEquals("FM-000001-9876543210",Commerce.trackingId(1,"9876543210"));assertEquals("FM-000002-9876543210",Commerce.trackingId(2,"9876543210"));assertEquals("FM-1000000-9876543210",Commerce.trackingId(1000000,"9876543210"));}
 @Test void rejectsInvalidValues(){assertThrows(IllegalArgumentException.class,()->Commerce.trackingId(0,"9876543210"));assertThrows(IllegalArgumentException.class,()->Commerce.trackingId(1,"123"));assertThrows(IllegalArgumentException.class,()->Commerce.trackingId(1,null));}
 @Test void legacyOrdersRetainInternalId(){FreshOrder order=new FreshOrder();order.id="legacy-id";assertEquals("legacy-id",order.getTrackingId());order.trackingId="FM-000001-9876543210";assertEquals(order.trackingId,order.getTrackingId());}
}
