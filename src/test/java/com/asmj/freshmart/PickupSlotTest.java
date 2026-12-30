package com.asmj.freshmart;
import java.time.*;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
class PickupSlotTest {
 @Test void validatesIndiaTimeAndLeadTime(){Clock c=Clock.fixed(Instant.parse("2026-12-30T04:30:00Z"),ZoneOffset.UTC); LocalDate d=LocalDate.of(2026,12,30); assertTrue(Commerce.validPickup(d,LocalTime.of(10,30),c)); assertFalse(Commerce.validPickup(d,LocalTime.of(10,0),c)); assertFalse(Commerce.validPickup(d,LocalTime.of(10,15),c)); assertFalse(Commerce.validPickup(d.plusDays(31),LocalTime.NOON,c)); assertFalse(Commerce.validPickup(null,LocalTime.NOON,c));}
}
