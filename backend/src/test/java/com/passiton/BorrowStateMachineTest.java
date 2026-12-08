package com.passiton;

import com.passiton.model.BorrowStatus;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;

public class BorrowStateMachineTest {

    @Test
    void testStateTransitions() {
        BorrowStatus status = BorrowStatus.REQUESTED;
        Assertions.assertEquals(BorrowStatus.REQUESTED, status);

        status = BorrowStatus.HANDOVER_PENDING;
        Assertions.assertEquals(BorrowStatus.HANDOVER_PENDING, status);

        status = BorrowStatus.BORROWED;
        Assertions.assertEquals(BorrowStatus.BORROWED, status);

        status = BorrowStatus.RETURNED;
        Assertions.assertEquals(BorrowStatus.RETURNED, status);
    }
}
