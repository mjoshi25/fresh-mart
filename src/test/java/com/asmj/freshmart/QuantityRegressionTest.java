package com.asmj.freshmart;
import java.math.BigDecimal;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
class QuantityRegressionTest {
 @Test void weighted(){assertTrue(Cart.validForUnit("kg",new BigDecimal("1.5"),false));assertTrue(Cart.validForUnit("kg",new BigDecimal("0.25"),false));assertFalse(Cart.validForUnit("kg",new BigDecimal("1.555"),false));}
 @Test void pieces(){assertFalse(Cart.validForUnit("piece",new BigDecimal("1.5"),false));assertTrue(Cart.validForUnit("piece",BigDecimal.ONE,false));}
 @Test void subtotal(){assertEquals(0,new BigDecimal("375.00").compareTo(new Cart.Line("a","Apple","kg",new BigDecimal("250"),new BigDecimal("1.5")).getSubtotal()));}
}
